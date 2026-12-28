//! Widgets by subject: each one is a small window of its own, anywhere on any screen, above the other windows or behind
//! them. The mini-dashboard's pill (`strip/`) lives beside them, with its own options.
pub mod cmd;
pub mod config;
pub mod drag;
pub mod feed;
pub mod place;
pub mod reads;
pub mod reads_net;
pub mod sources;
pub mod windows;

pub use config::{Arrangement, Format, Widget, WidgetsConfig};

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};

use crate::error::Result;
use crate::resilient::LockExt;

const FILE: &str = "widgets.json";
const TICK: Duration = Duration::from_secs(2);
/// Every widget and Ajustes hear a saved config.
pub const CONFIG_EVENT: &str = "widgets-config";
pub const NEWS_EVENT: &str = "widgets-news";

pub struct WidgetsState {
    path: PathBuf,
    cfg: Mutex<WidgetsConfig>,
    /// All of them in front for a moment, whatever each one's own choice. Never saved.
    peek: AtomicBool,
    dragging: AtomicBool,
    /// Size each page last measured, in logical px, by widget id.
    sizes: Mutex<HashMap<String, (f64, f64)>>,
    /// Whether each window was last told to be in front; the system is only asked again when it changes.
    seen: Mutex<HashMap<String, bool>>,
}

impl WidgetsState {
    pub fn load(dir: &Path) -> Self {
        let path = dir.join(FILE);
        let cfg: WidgetsConfig = crate::store::read_json(&path).ok().flatten().unwrap_or_default();
        Self {
            path,
            cfg: Mutex::new(cfg.sanitized()),
            peek: AtomicBool::new(false),
            dragging: AtomicBool::new(false),
            sizes: Mutex::default(),
            seen: Mutex::default(),
        }
    }

    pub fn cfg(&self) -> WidgetsConfig {
        self.cfg.lock_safe().clone()
    }

    pub fn set(&self, cfg: WidgetsConfig) -> Result<WidgetsConfig> {
        let cfg = cfg.sanitized();
        // Held through the write, so two saves can't land on disk in the other order.
        let mut now = self.cfg.lock_safe();
        crate::store::write_json_atomic(&self.path, &cfg)?;
        *now = cfg.clone();
        drop(now);
        crate::resilient::wake_watchers();
        Ok(cfg)
    }

    /// Changes one widget of the arrangement in use; written to disk only when `persist` says so (the end of a drag).
    pub fn change(&self, id: &str, persist: bool, f: impl FnOnce(&mut Widget)) -> Result<Option<Widget>> {
        let mut now = self.cfg.lock_safe();
        let mut next = now.clone();
        let Some(w) = next.find_mut(id) else { return Ok(None) };
        f(w);
        // The page sends the whole widget back; it may change everything but which one it is.
        w.id = id.to_string();
        let next = next.sanitized();
        if persist {
            crate::store::write_json_atomic(&self.path, &next)?;
        }
        *now = next;
        Ok(now.find_mut(id).map(|w| w.clone()))
    }

    pub fn peek(&self) -> bool {
        self.peek.load(Ordering::Relaxed)
    }

    fn set_peek(&self, on: bool) {
        self.peek.store(on, Ordering::Relaxed);
    }

    /// While a widget follows the cursor, the watcher leaves the places alone.
    fn dragging(&self) -> bool {
        self.dragging.load(Ordering::Relaxed)
    }

    fn set_dragging(&self, on: bool) {
        self.dragging.store(on, Ordering::Relaxed);
    }

    pub fn size(&self, id: &str) -> (f64, f64) {
        self.sizes.lock_safe().get(id).copied().unwrap_or(place::DEFAULT)
    }

    fn set_size(&self, id: &str, size: (f64, f64)) {
        self.sizes.lock_safe().insert(id.to_string(), place::clamp(size));
    }

    /// Its layer is told to the system again at the next look.
    fn relayer(&self, id: &str) {
        self.seen.lock_safe().remove(id);
    }

    fn forget(&self, id: &str) {
        self.sizes.lock_safe().remove(id);
        self.seen.lock_safe().remove(id);
    }
}

/// Whether a widget on screen shows `item`, for the readers that sleep while nobody does.
pub fn shows(app: &AppHandle, item: &str) -> bool {
    windows::supported() && app.try_state::<WidgetsState>().is_some_and(|s| s.cfg().shows(item))
}

/// Whether everything is in front for now, the mini-dashboard's pill included.
pub fn peeking(app: &AppHandle) -> bool {
    app.try_state::<WidgetsState>().is_some_and(|s| s.peek())
}

/// Brings every widget in front of the windows, and back to its own place on the second call.
pub fn toggle_peek(app: &AppHandle) -> bool {
    let Some(state) = app.try_state::<WidgetsState>() else { return false };
    let on = !state.peek();
    state.set_peek(on);
    crate::resilient::wake_watchers();
    on
}

/// Something a widget shows just changed: they read again now instead of at their next turn.
pub fn news(app: &AppHandle) {
    if let Some(shared) = app.try_state::<feed::Shared>() {
        shared.stale();
        for win in windows::open(app).into_values() {
            let _ = win.emit_to(win.label(), NEWS_EVENT, ());
        }
    }
}

/// Saves and lets every window follow: the watcher wakes with the save.
pub fn apply(app: &AppHandle, cfg: WidgetsConfig) -> Result<WidgetsConfig> {
    let saved = app.state::<WidgetsState>().set(cfg)?;
    let _ = app.emit(CONFIG_EVENT, &saved);
    Ok(saved)
}

/// Follows full-screen apps and monitors that come and go; without a widget on it sleeps until a save.
pub fn watch(app: AppHandle) {
    if !windows::supported() {
        return;
    }
    crate::resilient::supervise("widgets", {
        let app = app.clone();
        move || {
            let mut seen = crate::resilient::wake_revision();
            loop {
                windows::sync(&app);
                let any = app.state::<WidgetsState>().cfg().shown().next().is_some();
                seen = crate::resilient::wait_watchers(seen, any.then_some(TICK));
            }
        }
    });
    #[cfg(target_os = "macos")]
    windows::watch_hover(app.clone());
    sources::watch(app);
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
