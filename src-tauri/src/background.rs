//! The widget's four always-on watchers: auto-lock, window-position autosave, daily backup and
//! synced-folder polling. Each runs on its own thread for as long as the app is open.
use std::path::PathBuf;
use std::time::{Duration, Instant};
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

/// Starts all four watchers; called once from `setup()`.
pub fn start(app: AppHandle, dir: PathBuf) {
    watch_idle(app.clone());
    #[cfg(desktop)]
    watch_window_state(app.clone(), dir.clone());
    watch_backup(dir);
    watch_sync(app);
}

/// Auto-lock only needs the timer while the vault is unlocked and the option is not "never".
pub fn idle_active(unlocked: bool, minutes: i64) -> bool {
    unlocked && minutes != autolock::NEVER
}

/// Folder sync only needs polling with an unlocked vault and a folder configured.
pub fn sync_active(unlocked: bool, configured: bool) -> bool {
    unlocked && configured
}

/// Without this, an unlocked vault would survive any amount of time away from the machine. Locked or
/// "never" sleeps on the wake gate instead of waking every 20 s for nothing.
fn watch_idle(app: AppHandle) {
    crate::resilient::supervise("auto-lock", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            let Some(state) = app.try_state::<AppState>() else {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            };
            let minutes = autolock::limit(&state);
            if !idle_active(state.is_unlocked(), minutes) {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            seen = crate::resilient::wait_watchers(seen, Some(IDLE_POLL));
            let minutes = autolock::limit(&state);
            if minutes == autolock::NEVER || !state.is_unlocked() {
                continue;
            }
            let limit_ms = minutes * 60_000;
            if state.lock_if_idle(limit_ms) {
                crate::alerts::lock::wipe_on_lock(&app);
                let _ = tauri::Emitter::emit(&app, AUTO_LOCK_EVENT, limit_ms / 60_000);
            }
        }
    });
}

/// Same event as auto-lock: it's the only one the UI refreshes its locked state on.
pub fn lock_from_tray(app: &AppHandle) {
    let Some(state) = app.try_state::<AppState>() else {
        return;
    };
    if crate::unlock::passwordless::active(&state) {
        return;
    }
    // Payload 0 tells the UI the lock was manual, not idle.
    if state.lock_now() {
        crate::alerts::lock::wipe_on_lock(app);
        let _ = tauri::Emitter::emit(app, AUTO_LOCK_EVENT, 0u32);
    }
}

/// Position and size hit disk at most every 2s, not on every dragged pixel; a clean state sleeps until a
/// window change wakes it through the shared watcher gate.
#[cfg(desktop)]
fn watch_window_state(app: AppHandle, dir: PathBuf) {
    crate::resilient::supervise("window-state", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            let state = app.state::<crate::window::state::WindowState>();
            if !state.is_dirty() {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            let started = Instant::now();
            while started.elapsed() < WINDOW_STATE_POLL {
                let remaining = WINDOW_STATE_POLL.saturating_sub(started.elapsed());
                let next = crate::resilient::wait_watchers(seen, Some(remaining));
                if next == seen {
                    break;
                }
                seen = next;
            }
            if let Err(e) = state.save_if_dirty(&dir) {
                eprintln!("posicao da janela nao gravou: {e}");
            }
        }
    });
}

/// Daily copy of the encrypted envelope; doesn't need the vault unlocked.
fn watch_backup(dir: PathBuf) {
    crate::resilient::supervise("daily-backup", move || {
        std::thread::sleep(BACKUP_FIRST_RUN);
        loop {
            if let Err(e) = backup::daily(&dir, &backup::today()) {
                eprintln!("backup diario falhou: {e}");
            }
            std::thread::sleep(BACKUP_POLL);
        }
    });
}

/// Merges in whatever showed up in a synced folder; a no-op without one configured or while locked, and
/// those cases sleep on the wake gate instead of polling every few minutes.
fn watch_sync(app: AppHandle) {
    crate::resilient::supervise("folder-sync", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            let Some(state) = app.try_state::<AppState>() else {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            };
            if !sync_active(state.is_unlocked(), sync::folder(&state.dir).is_some()) {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            // Backs off after repeated failures (5 -> 15 -> 30 -> 60 min) so a bad folder or password isn't retried every cycle.
            let interval = sync::poll_interval(state.sync.status().consecutive_failures);
            let deadline = Instant::now() + interval;
            loop {
                let remaining = deadline.saturating_duration_since(Instant::now());
                if remaining.is_zero() {
                    break;
                }
                let next = crate::resilient::wait_watchers(seen, Some(remaining));
                if next == seen {
                    break;
                }
                seen = next;
                let Some(state) = app.try_state::<AppState>() else { break };
                if !state.is_unlocked() || sync::folder(&state.dir).is_none() {
                    break;
                }
            }
            let Some(state) = app.try_state::<AppState>() else { continue };
            if !state.is_unlocked() || sync::folder(&state.dir).is_none() {
                continue;
            }
            if let Err(e) = sync::poll_and_merge(&state) {
                eprintln!("sincronizacao automatica falhou: {e}");
            }
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn background_watchers_are_idle_when_locked_or_disabled() {
        assert!(!idle_active(false, 15), "locked vault must not run the auto-lock clock");
        assert!(!idle_active(true, autolock::NEVER), "the explicit never choice must not poll");
        assert!(idle_active(true, 15));
        assert!(!sync_active(false, true));
        assert!(!sync_active(true, false), "no folder configured must not poll");
        assert!(sync_active(true, true));
    }
}
