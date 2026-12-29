use tauri::State;
#[cfg(desktop)]
use tauri_plugin_dialog::DialogExt;

use crate::backup::ImportSummary;
use crate::error::{AppError, Result};
use crate::sync;
use crate::vault::AppState;

#[tauri::command(async)]
pub fn sync_get(state: State<'_, AppState>) -> Option<String> {
    sync::folder(&state.dir).map(|p| p.display().to_string())
}

/// The path comes from the native dialog, never from the webview, like `backup_export`/`backup_import`.
#[tauri::command(async)]
pub fn sync_set_folder(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<Option<String>> {
    if !state.is_unlocked() {
        return Err(AppError::Locked);
    }
    crate::unlock::passwordless::refuse_leaving(&state)?;
    let Some(folder) = pick_folder(&app)? else {
        return Ok(None);
    };
    // Again: the password may have gone while the dialog was open.
    crate::unlock::passwordless::refuse_leaving(&state)?;
    sync::set_folder(&state, folder.clone())?;
    Ok(Some(folder.display().to_string()))
}

#[cfg(desktop)]
fn pick_folder(app: &tauri::AppHandle) -> Result<Option<std::path::PathBuf>> {
    let Some(chosen) = app.dialog().file().blocking_pick_folder() else {
        return Ok(None);
    };
    chosen.into_path().map(Some).map_err(|e| AppError::Io(e.to_string()))
}

/// A phone's folder picker hands back a content URI, not a path the poller could read.
#[cfg(mobile)]
fn pick_folder(_app: &tauri::AppHandle) -> Result<Option<std::path::PathBuf>> {
    Err(AppError::Config(
        crate::lang::tr(
            "a pasta sincronizada não existe no celular; use o backup",
            "the synced folder does not exist on mobile; use backup",
        )
        .into(),
    ))
}

#[tauri::command(async)]
pub fn sync_clear(state: State<'_, AppState>) -> Result<()> {
    sync::clear_folder(&state.dir)
}

/// Manual nudge for immediate feedback; the same merge already runs on unlock and every few minutes.
#[tauri::command(async)]
pub fn sync_now(state: State<'_, AppState>) -> Result<Option<ImportSummary>> {
    state.sync.reset_backoff();
    sync::poll_and_merge(&state)
}

/// Read-only: what the last export and merge did. Never touches the vault.
#[tauri::command(async)]
pub fn sync_status(state: State<'_, AppState>) -> sync::SyncStatus {
    state.sync.status()
}
