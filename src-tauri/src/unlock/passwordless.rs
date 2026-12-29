//! A vault without a master password: a random one sits in a plain file next to it, so the app opens by itself.
//! The files keep their seal, but whoever reads the data folder can open them; the UI says so before it is chosen.
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};
use zeroize::{Zeroize, ZeroizeOnDrop, Zeroizing};

use crate::error::{AppError, Result};
use crate::password::PasswordChanged;
use crate::resilient::LockExt;
use crate::store;
use crate::vault::AppState;

/// One change at a time: a second one overwriting the file mid-change would leave a vault nothing opens.
static GATE: Mutex<()> = Mutex::new(());

#[derive(Serialize, Deserialize, Zeroize, ZeroizeOnDrop)]
struct Stored {
    secret: String,
}

pub fn path(dir: &Path) -> PathBuf {
    dir.join("sem-senha.json")
}

fn stored(dir: &Path) -> Result<Option<Zeroizing<String>>> {
    Ok(store::read_json::<Stored>(&path(dir))?.map(|s| Zeroizing::new(s.secret.clone())))
}

fn write(dir: &Path, secret: &str) -> Result<()> {
    store::write_json_atomic(&path(dir), &Stored { secret: secret.into() })
}

fn forget(dir: &Path) {
    let _ = std::fs::remove_file(path(dir));
}

fn new_secret() -> Zeroizing<String> {
    let mut bytes = Zeroizing::new([0u8; 32]);
    rand::fill(&mut *bytes);
    Zeroizing::new(bytes.iter().map(|b| format!("{b:02x}")).collect())
}

/// The secret of an open vault that has no password; a leftover file that isn't this vault's doesn't count.
fn in_use(state: &AppState) -> Result<Option<Zeroizing<String>>> {
    let session = state.session_password()?;
    Ok(stored(&state.dir)?.filter(|s| **s == *session))
}

/// Whether the open vault has no password: it never locks, since a lock would open again by itself.
pub fn active(state: &AppState) -> bool {
    matches!(in_use(state), Ok(Some(_)))
}

pub fn create(state: &AppState) -> Result<()> {
    let _gate = GATE.lock_safe();
    if state.vault_exists() {
        return Err(AppError::AlreadyExists);
    }
    // A secret already there may still seal the copies of a vault whose file went missing.
    let secret = stored(&state.dir)?.unwrap_or_else(new_secret);
    write(&state.dir, &secret)?;
    // Left by a vault whose file went missing: the first save would replace the shared copy with one nobody opens.
    if crate::sync::folder(&state.dir).is_some() {
        crate::sync::clear_folder(&state.dir)?;
    }
    state.create(&secret)
}

/// Opens the vault that has no password. A secret that doesn't fit means the vault has one: the lock screen asks.
pub fn open(state: &AppState) -> Result<()> {
    if state.is_unlocked() || !path(&state.dir).exists() {
        return Ok(());
    }
    let _gate = GATE.lock_safe();
    if state.is_unlocked() || !state.vault_exists() {
        return Ok(());
    }
    let Some(secret) = stored(&state.dir)? else { return Ok(()) };
    match state.unlock(&secret) {
        Err(AppError::WrongPassword) => Ok(()),
        other => other,
    }
}

/// A missing password is a vault without one: no `new` removes it, no `current` gives it the first.
pub fn change(
    state: &AppState,
    current: Option<Zeroizing<String>>,
    new: Option<Zeroizing<String>>,
) -> Result<PasswordChanged> {
    match (current, new) {
        (Some(current), Some(new)) => state.change_password(&current, &new),
        (Some(current), None) => remove_password(state, &current),
        (None, Some(new)) => set_password(state, &new),
        (None, None) => Err(AppError::WrongPassword),
    }
}

/// The secret reaches the disk before the vault is sealed with it: a crash in between leaves the password working.
pub fn remove_password(state: &AppState, current: &str) -> Result<PasswordChanged> {
    let _gate = GATE.lock_safe();
    if in_use(state)?.is_some() {
        return Err(config("o cofre já está sem senha", "the vault already has no password"));
    }
    if crate::sync::folder(&state.dir).is_some() {
        return Err(config(
            "pare a pasta sincronizada antes: sem senha, as outras máquinas não abririam o cofre",
            "stop the synced folder first: without a password, the other machines could not open the vault",
        ));
    }
    let secret = new_secret();
    write(&state.dir, &secret)?;
    state.change_password(current, &secret).inspect_err(|_| forget(&state.dir))
}

/// Gives a password to a vault that has none.
pub fn set_password(state: &AppState, new: &str) -> Result<PasswordChanged> {
    let _gate = GATE.lock_safe();
    let secret = in_use(state)?.ok_or_else(|| config("informe a senha atual", "enter the current password"))?;
    let changed = state.change_password(&secret, new)?;
    // A leftover opens nothing any more: the vault and its copies are sealed with the new password.
    forget(&state.dir);
    // The idle clock sleeps with no deadline while there is no password: without this it would never start.
    crate::resilient::wake_watchers();
    Ok(changed)
}

/// After an unlock by password, a secret left by an interrupted change is of no use.
pub fn drop_leftover(state: &AppState) {
    let _gate = GATE.lock_safe();
    if matches!(in_use(state), Ok(None)) {
        forget(&state.dir);
    }
}

/// A vault that leaves this machine without a password could never be opened: the secret stays here.
pub fn refuse_leaving(state: &AppState) -> Result<()> {
    if !active(state) {
        return Ok(());
    }
    Err(config(
        "crie uma senha mestra em Segurança antes: sem ela, este arquivo só abriria neste computador",
        "create a master password in Security first: without one, this file would only open on this computer",
    ))
}

fn config(pt: &'static str, en: &'static str) -> AppError {
    AppError::Config(crate::lang::tr(pt, en).into())
}

#[derive(Serialize)]
pub struct Status {
    exists: bool,
    unlocked: bool,
    passwordless: bool,
}

/// The first thing the UI asks, so a vault without a password opens here, before any lock screen.
#[tauri::command(async)]
pub fn vault_status(app: AppHandle, state: State<'_, AppState>) -> Result<Status> {
    open(&state)?;
    let status = Status { exists: state.vault_exists(), unlocked: state.is_unlocked(), passwordless: active(&state) };
    #[cfg(desktop)]
    if let Some(items) = app.try_state::<crate::lang::TrayLabels>() {
        let _ = items.lock.set_enabled(!status.passwordless);
    }
    let _ = &app;
    Ok(status)
}

#[cfg(test)]
#[path = "passwordless_tests.rs"]
mod tests;
