//! Master password change: everything the old key protects is re-encrypted with the new one.
use crate::resilient::LockExt;
use serde::Serialize;
use std::path::{Path, PathBuf};
use tauri::State;
use zeroize::Zeroizing;

use crate::activity::ACTIVITY_AAD;
use crate::backup::{backups_dir, EXTENSION};
use crate::clipboard::{picture, CLIP_AAD};
use crate::crypto::VaultKey;
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::note_images::{self, NOTE_IMAGE_AAD};
use crate::store::{self, SealedBlob, DRIVE_AAD, GITHUB_AAD, GITLAB_AAD, MODELS_AAD, VAULT_AAD};
use crate::vault::{check_new_password, AppState};

/// Envelope read with the old key and already sealed with the new one, ready to write.
struct Reencrypted {
    path: PathBuf,
    blob: SealedBlob,
}

impl AppState {
    /// Nothing hits disk before every envelope opens with the old key, so a wrong password leaves the vault unchanged; once the vault is sealed with the new key the change stands.
    pub fn change_password(&self, current_password: &str, new_password: &str) -> Result<PasswordChanged> {
        check_new_password(new_password)?;
        if new_password == current_password {
            return Err(AppError::Config(
                crate::lang::tr("a nova senha é igual à atual", "the new password is the same as the current one")
                    .into(),
            ));
        }
        // Held start to finish: no watcher writes with the old key mid-change.
        let mut guard = self.session.lock_safe();
        let session = guard.as_mut().ok_or(AppError::Locked)?;
        let vault: SealedBlob = store::read_json(&store::vault_path(&self.dir))?.ok_or(AppError::NotFound)?;
        vault.derive_key(current_password).and_then(|k| vault.open(&k, VAULT_AAD)).map_err(|_| {
            AppError::Config(crate::lang::tr("a senha atual não confere", "the current password does not match").into())
        })?;

        let salt = store::new_salt();
        // Same cost as before: a vault upgraded to a dearer profile keeps it across password changes.
        let key = VaultKey::derive_with(new_password, &salt, session.key.kdf())?;
        let (mut batch, mut discard) = (Vec::new(), Vec::new());
        for (path, aad, disposable) in peripherals(&self.dir) {
            match reencrypt(&path, aad, &session.key, &key, &salt) {
                Ok(Some(r)) => batch.push(r),
                Ok(None) => {}
                // Discard only unreadable clipboard or activity content; a disk error (antivirus, permission) must not wipe history.
                Err(e) if disposable && !matches!(e, AppError::Io(_)) => discard.push(path),
                Err(e) => return Err(e),
            }
        }
        batch.extend(reencrypted_backups(&self.dir, &session.key, &key, &salt));
        // Staged, not in place: until the vault is written, the old password must still open everything.
        for r in &batch {
            store::write_json_atomic(&staged(&r.path), &r.blob)?;
        }
        stage_images(&self.dir, &session.key, &key, &salt)?;
        for path in discard {
            std::fs::remove_file(path)?;
        }
        // Still under the lock, so no crash leaves biometrics holding a password that opens nothing.
        let biometric = crate::biometric::enabled(&self.dir);
        if biometric {
            crate::biometric::disable(&self.dir)?;
        }
        let plain = Zeroizing::new(serde_json::to_vec(&session.data)?);
        let blob = SealedBlob::seal(&key, &salt, &plain, VAULT_AAD, now_ms())?;
        store::write_json_atomic(&store::vault_path(&self.dir), &blob)?;
        // The vault is sealed with the new password from here on: a leftover is settled on the next unlock, not an error.
        let pending = finish_interrupted(&self.dir, &salt) > 0;
        session.key = key;
        session.salt = salt;
        session.password = Zeroizing::new(new_password.to_string());
        drop(guard);
        self.touch();
        // The synced folder still holds the vault sealed with the old password until this export; a failure lands in the sync status.
        let _ = crate::sync::export_replacing(self);
        Ok(PasswordChanged { biometric_disabled: biometric, pending })
    }
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PasswordChanged {
    pub biometric_disabled: bool,
    /// A re-sealed copy couldn't replace its file yet; the next unlock finishes it.
    pub pending: bool,
}

/// Every sealed file that carries the vault key (plus whether unreadable content may be discarded), shared by change and recovery so no file is forgotten in one of them.
fn peripherals(dir: &Path) -> Vec<(PathBuf, &'static [u8], bool)> {
    vec![
        (store::drive_path(dir), DRIVE_AAD, false),
        (store::github_path(dir), GITHUB_AAD, false),
        (store::gitlab_path(dir), GITLAB_AAD, false),
        (store::models_path(dir), MODELS_AAD, false),
        (store::steam_path(dir), crate::store::STEAM_AAD, false),
        (store::traffic_path(dir), crate::traffic::AAD, false),
        (store::steam_deals_path(dir), crate::steam::alert::AAD, true),
        (store::wallet_path(dir), crate::market::wallet::AAD, false),
        (crate::routine::actions::path(dir), crate::routine::actions::AAD, false),
        (store::clip_path(dir), CLIP_AAD, true),
        (store::activity_path(dir), ACTIVITY_AAD, true),
        (store::health_path(dir), crate::health::AAD, false),
        (crate::calendar::feeds::path(dir), crate::calendar::feeds::AAD, false),
        (crate::agents::path(dir), crate::agents::AAD, false),
        (store::mentions_path(dir), crate::mentions::state::AAD, false),
        (store::repos_path(dir), crate::repos::persist::AAD, true),
        (crate::mcp::token_path(dir), crate::mcp::TOKEN_AAD, true),
        (crate::mcp::agents_path(dir), crate::mcp::AGENTS_AAD, true),
    ]
}

/// Settles staged copies left by a change: same salt as the vault means it was written, so swap; anything else is stale.
/// Best effort per file: one the OS still holds back is retried on the next unlock.
pub(crate) fn finish_interrupted(dir: &Path, vault_salt: &[u8]) -> usize {
    let mut pending = 0;
    let paths = peripherals(dir).into_iter().map(|(path, _, _)| path);
    for path in paths.chain(backup_files(dir)).chain(note_images::files(dir)).chain(picture::files(dir)) {
        let next = staged(&path);
        let settled = match store::read_json::<SealedBlob>(&next) {
            Ok(None) => Ok(()),
            Ok(Some(b)) if b.salt_bytes().ok().as_deref() == Some(vault_salt) => std::fs::rename(&next, &path),
            _ => std::fs::remove_file(&next),
        };
        if let Err(e) = settled {
            pending += 1;
            eprintln!("canto: could not settle {}: {e}", next.display());
        }
    }
    pending
}

fn backup_files(dir: &Path) -> Vec<PathBuf> {
    let Ok(entries) = std::fs::read_dir(backups_dir(dir)) else {
        return Vec::new();
    };
    entries.filter_map(|e| e.ok().map(|e| e.path())).filter(|p| p.extension().is_some_and(|x| x == EXTENSION)).collect()
}

/// Where the re-sealed copy waits until the vault itself is written.
pub(crate) fn staged(path: &Path) -> PathBuf {
    let mut name = path.file_name().unwrap_or_default().to_os_string();
    name.push(".next");
    path.with_file_name(name)
}

fn reencrypt(path: &Path, aad: &[u8], old: &VaultKey, new: &VaultKey, salt: &[u8]) -> Result<Option<Reencrypted>> {
    let Some(blob) = store::read_json::<SealedBlob>(path)? else {
        return Ok(None);
    };
    let plain = blob.open(old, aad)?;
    let blob = SealedBlob::seal(new, salt, &plain, aad, blob.updated_at)?;
    Ok(Some(Reencrypted { path: path.to_path_buf(), blob }))
}

/// Backups follow the password change, otherwise none of them would import afterward; one already unreadable with the old key is left as-is.
fn reencrypted_backups(dir: &Path, old: &VaultKey, new: &VaultKey, salt: &[u8]) -> Vec<Reencrypted> {
    backup_files(dir).into_iter().filter_map(|p| reencrypt(&p, VAULT_AAD, old, new, salt).ok().flatten()).collect()
}

/// Staged one at a time, not batched: dozens of 2 MB images would otherwise sit in RAM together.
fn stage_images(dir: &Path, old: &VaultKey, new: &VaultKey, salt: &[u8]) -> Result<()> {
    let notes = note_images::files(dir).into_iter().map(|p| (p, NOTE_IMAGE_AAD));
    for (path, aad) in notes.chain(picture::files(dir).into_iter().map(|p| (p, picture::CLIP_IMAGE_AAD))) {
        match reencrypt(&path, aad, old, new, salt) {
            Ok(Some(r)) => store::write_json_atomic(&staged(&r.path), &r.blob)?,
            Ok(None) => {}
            Err(e @ AppError::Io(_)) => return Err(e),
            // Already unreadable with the old key: left as-is, shown as unavailable.
            Err(_) => {}
        }
    }
    Ok(())
}

#[tauri::command(async)]
pub fn vault_change_password(
    state: State<'_, AppState>,
    current_password: Option<String>,
    new_password: Option<String>,
) -> Result<PasswordChanged> {
    let (current, new) = (current_password.map(Zeroizing::new), new_password.map(Zeroizing::new));
    let changed = crate::unlock::passwordless::change(&state, current, new)?;
    if changed.biometric_disabled {
        crate::biometric::cmd::delete_credential();
    }
    Ok(changed)
}

#[cfg(test)]
#[path = "password_tests.rs"]
mod tests;
