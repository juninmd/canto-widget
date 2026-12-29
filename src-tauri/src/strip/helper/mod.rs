//! The bird as a helper: a task for the time left, a pause, the rain over an appointment, today's birthdays and the end
//! of the day. The watcher works it out from what the app already reads; kept in RAM only, as it holds names and titles.
pub mod config;
pub mod rules;
pub mod watch;

use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::resilient::LockExt;
use rules::{Close, Pick, Rain};

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct View {
    /// Local day it was worked out on, "YYYY-MM-DD".
    pub day: String,
    /// The best task first.
    pub next: Vec<Pick>,
    /// When the time left ends; `None` with nothing else today.
    pub free_until: Option<i64>,
    /// Start of a stretch at the computer long enough to call for a pause.
    pub pause_since: Option<i64>,
    pub rain: Option<Rain>,
    pub birthdays: Vec<String>,
    pub close: Option<Close>,
}

#[derive(Default)]
pub struct Helper(Mutex<Option<View>>);

impl Helper {
    pub fn set(&self, view: Option<View>) {
        *self.0.lock_safe() = view;
    }
}

/// `None` behind a locked vault, even before the watcher clears it.
pub fn view(app: &AppHandle) -> Option<View> {
    let open = app.state::<crate::vault::AppState>().is_unlocked();
    open.then(|| app.state::<Helper>().0.lock_safe().clone()).flatten()
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
