//! What became of each alert today, for the notifications column of the maximized mode.
//! Memory only: meeting and PR titles are as sensitive as the agenda, so nothing is written to disk.
use crate::resilient::LockExt;
use std::collections::VecDeque;
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};
use tauri::Manager;

use crate::calendar::AgendaItem;

/// A day of alerts is a few dozen; the bound only protects a long-running widget.
pub const MAX_ENTRIES: usize = 50;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Outcome {
    /// The main action: joined the meeting, opened the PR, completed the task.
    Done,
    Snoozed,
    Closed,
    Muted,
}

#[derive(Debug, Clone, Serialize)]
pub struct Resolved {
    pub item: AgendaItem,
    pub outcome: Outcome,
    /// Unix milliseconds; the webview decides what "today" means (the Rust timezone is unreliable).
    pub at: i64,
}

#[derive(Default)]
pub struct AlertLog(Mutex<VecDeque<Resolved>>);

impl AlertLog {
    pub fn push(&self, mut item: AgendaItem, outcome: Outcome, at: i64) {
        // The column shows a title and an outcome: a day of company-wide meetings need not stay whole in memory.
        item.attendees.clear();
        item.description_html.clear();
        let mut list = self.0.lock_safe();
        list.push_front(Resolved { item, outcome, at });
        list.truncate(MAX_ENTRIES);
    }

    pub fn list(&self) -> Vec<Resolved> {
        self.0.lock_safe().iter().cloned().collect()
    }

    pub fn clear(&self) {
        self.0.lock_safe().clear();
    }
}

fn now_ms() -> i64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |d| d.as_millis() as i64)
}

pub fn record(app: &tauri::AppHandle, item: AgendaItem, outcome: Outcome) {
    if !app.try_state::<crate::vault::AppState>().is_some_and(|s| s.is_unlocked()) {
        return;
    }
    if let Some(log) = app.try_state::<AlertLog>() {
        log.push(item, outcome, now_ms());
    }
}

#[tauri::command]
pub fn alert_log(app: tauri::AppHandle, log: tauri::State<'_, AlertLog>) -> Vec<Resolved> {
    if app.try_state::<crate::vault::AppState>().is_some_and(|s| s.is_unlocked()) {
        log.list()
    } else {
        Vec::new()
    }
}

#[cfg(test)]
#[path = "alert_log_tests.rs"]
mod tests;
