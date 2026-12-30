//! Export path of folder sync: before overwriting `canto.canto`, merge whatever another machine
//! left there, or refuse and leave the remote file untouched. The pure decision lives in
//! `plan_export`; the side effects stay under `sync::EXPORT_LOCK`.
use std::cell::Cell;
use std::path::Path;

use crate::backup;
use crate::error::{AppError, Result};
use crate::resilient::LockExt;
use crate::store;
use crate::sync;
use crate::vault::AppState;

/// What to do with the destination bytes before writing this machine's vault.
#[derive(Debug, PartialEq)]
pub enum ExportPlan {
    /// Missing file, or exactly the bytes this machine already wrote/merged.
    Write,
    /// Another machine's bytes: merge them locally, then export the merged vault.
    MergeThenWrite,
    /// Already known unreadable: keep the remote file and the error, do not derive the key again.
    Refuse(&'static str),
}

/// Pure classification of the remote file: comparing hashes avoids re-opening our own export and
/// backs off from bytes already known to be foreign or corrupt.
pub fn plan_export(
    dest_bytes: Option<&[u8]>,
    ultimo_hash: Option<&str>,
    seen_hash: Option<&str>,
    failed_hash: Option<&str>,
) -> ExportPlan {
    let Some(bytes) = dest_bytes else { return ExportPlan::Write };
    let h = sync::hash(bytes);
    if ultimo_hash == Some(h.as_str()) || seen_hash == Some(h.as_str()) {
        return ExportPlan::Write;
    }
    if failed_hash == Some(h.as_str()) {
        return ExportPlan::Refuse("known-unreadable");
    }
    ExportPlan::MergeThenWrite
}

thread_local! {
    /// Same-thread reentry: a merge persists the vault, which calls `export_tracked` again.
    static EXPORTING: Cell<bool> = const { Cell::new(false) };
}

struct ExportGuard;

impl ExportGuard {
    fn enter() -> Option<Self> {
        if EXPORTING.with(|f| f.replace(true)) {
            None
        } else {
            Some(Self)
        }
    }
}

impl Drop for ExportGuard {
    fn drop(&mut self) {
        EXPORTING.with(|f| f.set(false));
    }
}

enum Outcome {
    Done,
    Refused(AppError),
    Failed(AppError),
}

fn refusal() -> AppError {
    AppError::Config(
        crate::lang::tr(
            "o arquivo na pasta sincronizada não pôde ser mesclado; nada foi sobrescrito",
            "the file in the synced folder could not be merged; nothing was overwritten",
        )
        .into(),
    )
}

fn too_big() -> &'static str {
    crate::lang::tr("arquivo grande demais para ser um backup do Canto", "file too big to be a Canto backup")
}

fn write(state: &AppState, dest: &Path) -> Outcome {
    // The hash is of the bytes this machine wrote, never of a read-back: the sync client may have swapped the file already.
    match backup::export(&state.dir, dest) {
        Ok(bytes) => {
            let mut prefs = sync::load(&state.dir);
            prefs.ultimo_hash = Some(sync::hash(&bytes));
            match store::write_json_atomic(&sync::path(&state.dir), &prefs) {
                Ok(()) => {
                    *state.sync.failed_hash.lock_safe() = None;
                    Outcome::Done
                }
                Err(e) => Outcome::Failed(e),
            }
        }
        Err(e) => Outcome::Failed(e),
    }
}

fn export_locked(state: &AppState, folder: &Path, replace: bool) -> Outcome {
    let dest = sync::target(folder);
    if replace {
        // Master password change: the folder may still hold bytes sealed under the old key.
        return write(state, &dest);
    }
    let dest_bytes = match std::fs::metadata(&dest) {
        Ok(_) => match store::read_capped(&dest, backup::MAX_BYTES, too_big()) {
            Ok(bytes) => Some(bytes),
            Err(e) => return Outcome::Refused(e),
        },
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => None,
        Err(e) => return Outcome::Failed(e.into()),
    };
    let prefs = sync::load(&state.dir);
    let seen = state.sync.seen_hash.lock_safe().clone();
    let failed = state.sync.failed_hash.lock_safe().clone();
    let plan = plan_export(dest_bytes.as_deref(), prefs.ultimo_hash.as_deref(), seen.as_deref(), failed.as_deref());
    match plan {
        ExportPlan::Refuse(_) => {
            let e = state.sync.status().last_merge_error.map(AppError::Config).unwrap_or_else(refusal);
            return Outcome::Refused(e);
        }
        ExportPlan::MergeThenWrite => {
            let bytes = dest_bytes.expect("MergeThenWrite only comes from destination bytes");
            let remote_hash = sync::hash(&bytes);
            if !state.is_unlocked() {
                return Outcome::Refused(AppError::Locked);
            }
            if let Err(e) = backup::import_bytes(state, &bytes, true) {
                if matches!(e, AppError::Config(_) | AppError::Format(_)) {
                    *state.sync.failed_hash.lock_safe() = Some(remote_hash);
                }
                return Outcome::Refused(e);
            }
            *state.sync.seen_hash.lock_safe() = Some(remote_hash);
        }
        ExportPlan::Write => {}
    }
    write(state, &dest)
}

fn attempt(state: &AppState, replace: bool) -> Option<Outcome> {
    let _guard = ExportGuard::enter()?;
    let folder = sync::folder(&state.dir)?;
    let _lock = sync::EXPORT_LOCK.lock_safe();
    Some(export_locked(state, &folder, replace))
}

fn tracked(state: &AppState, replace: bool) -> Result<()> {
    let Some(outcome) = attempt(state, replace) else { return Ok(()) };
    match outcome {
        Outcome::Done => {
            state.sync.record(true, None);
            Ok(())
        }
        Outcome::Refused(e) => {
            state.sync.record(false, Some(&e));
            Err(e)
        }
        Outcome::Failed(e) => {
            state.sync.record(true, Some(&e));
            Err(e)
        }
    }
}

/// Copies the current encrypted vault into the synced folder, merging the remote first when it
/// holds another machine's bytes. No status recording (tests and `export_tracked`).
pub fn export_now(state: &AppState) -> Result<()> {
    match attempt(state, false) {
        None | Some(Outcome::Done) => Ok(()),
        Some(Outcome::Refused(e) | Outcome::Failed(e)) => Err(e),
    }
}

/// `export_now` plus the result in the status; used wherever an `AppState` is at hand.
pub fn export_tracked(state: &AppState) -> Result<()> {
    tracked(state, false)
}

/// Export after a master password change: replaces the folder copy instead of merging old-key bytes.
pub fn export_replacing(state: &AppState) -> Result<()> {
    tracked(state, true)
}

#[cfg(test)]
#[path = "sync_export_tests.rs"]
mod tests;
