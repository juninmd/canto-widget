//! The widget's four always-on watchers: auto-lock, window-position autosave, daily backup and
//! synced-folder polling. Each runs on its own thread for as long as the app is open.
use std::path::PathBuf;
use std::time::Duration;
use tauri::{AppHandle, Manager};

use crate::vault::AppState;
use crate::{autolock, backup, sync};

/// Frozen event name: the frontend listens for this literal in `App.tsx`.
pub const AUTO_LOCK_EVENT: &str = "canto://auto-lock";

const IDLE_POLL: Duration = Duration::from_secs(20);
#[cfg(desktop)]
const WINDOW_STATE_POLL: Duration = Duration::from_secs(2);
const BACKUP_POLL: Duration = Duration::from_secs(30 * 60);
/// Startup reads the vault and the feeds; the first daily copy waits for that I/O to settle.
const BACKUP_FIRST_RUN: Duration = Duration::from_secs(60);
const SYNC_POLL: Duration = Duration::from_secs(5 * 60);

/// Starts all four watchers; called once from `setup()`.
pub fn start(app: AppHandle, dir: PathBuf) {
    watch_idle(app.clone());
    #[cfg(desktop)]
    watch_window_state(app.clone(), dir.clone());
    watch_backup(dir);
    watch_sync(app);
}

/// Without this, an unlocked vault would survive any amount of time away from the machine.
fn watch_idle(app: AppHandle) {
    crate::resilient::supervise("auto-lock", move || loop {
        std::thread::sleep(IDLE_POLL);
        let Some(state) = app.try_state::<AppState>() else {
            continue;
        };
        let minutes = autolock::minutes(&state.dir);
        if minutes == autolock::NEVER {
            continue;
        }
        let limit_ms = minutes * 60_000;
        if state.lock_if_idle(limit_ms) {
            let _ = tauri::Emitter::emit(&app, AUTO_LOCK_EVENT, limit_ms / 60_000);
        }
    });
}

/// Same event as auto-lock: it's the only one the UI refreshes its locked state on.
pub fn lock_from_tray(app: &AppHandle) {
    let Some(state) = app.try_state::<AppState>() else {
        return;
    };
    // Payload 0 tells the UI the lock was manual, not idle.
    if state.lock_now() {
        let _ = tauri::Emitter::emit(app, AUTO_LOCK_EVENT, 0u32);
    }
}

/// Position and size hit disk at most every 2s, not on every dragged pixel.
#[cfg(desktop)]
fn watch_window_state(app: AppHandle, dir: PathBuf) {
    crate::resilient::supervise("window-state", move || loop {
        std::thread::sleep(WINDOW_STATE_POLL);
        if let Err(e) = app.state::<crate::window::state::WindowState>().save_if_dirty(&dir) {
            eprintln!("posicao da janela nao gravou: {e}");
        }
    });
}

/// Daily copy of the encrypted envelope; doesn't need the vault unlocked.
fn watch_backup(dir: PathBuf) {
    crate::resilient::supervise("daily-backup", move || {
        std::thread::sleep(BACKUP_FIRST_RUN);
        loop {
            if let Err(e) = backup::daily(&dir, &backup::today_utc()) {
                eprintln!("backup diario falhou: {e}");
            }
            std::thread::sleep(BACKUP_POLL);
        }
    });
}

/// Merges in whatever showed up in a synced folder; a no-op without one configured or while locked.
fn watch_sync(app: AppHandle) {
    crate::resilient::supervise("folder-sync", move || loop {
        let Some(state) = app.try_state::<AppState>() else {
            std::thread::sleep(SYNC_POLL);
            continue;
        };
        // Backs off after repeated failures (5 -> 15 -> 30 -> 60 min) so a bad folder or password isn't retried every cycle.
        std::thread::sleep(sync::poll_interval(state.sync.status().consecutive_failures));
        if let Err(e) = sync::poll_and_merge(&state) {
            eprintln!("sincronizacao automatica falhou: {e}");
        }
    });
}
