//! Opt-in: a sign-in code that just arrived by e-mail shows on the pill, ready to copy. The code lives only in RAM, for
//! a few minutes, and never enters the clipboard history.
use std::collections::{HashSet, VecDeque};
use std::sync::Mutex;
use std::time::Duration;

use serde::Serialize;
use tauri::{AppHandle, Manager, State};
use tauri_plugin_clipboard_manager::ClipboardExt;

use crate::error::{AppError, Result};
use crate::gmail::alert::GmailAlerts;
use crate::gmail::Mail;
use crate::model::now_ms;
use crate::resilient::LockExt;
use crate::vault::AppState;

/// Whoever is signing in waits for this, so it is quicker than the other mail readings; one listing costs 5 quota units.
const TICK: Duration = Duration::from_secs(15);
/// Most services expire theirs in five to ten minutes; past this an unused code only gets in the way.
const LIFE_MS: i64 = 5 * 60_000;
const RECENT_MAX: usize = 8;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Code {
    pub value: String,
    pub from: String,
    /// When its e-mail arrived, in ms.
    pub at: i64,
}

#[derive(Default)]
pub struct GmailCodes {
    now: Mutex<Option<Code>>,
    /// Latest codes, copied or not: the clipboard history skips them even when copied from the browser.
    recent: Mutex<VecDeque<String>>,
}

impl GmailCodes {
    pub fn arrived(&self, code: Code) {
        let mut recent = self.recent.lock_safe();
        if !recent.contains(&code.value) {
            recent.push_front(code.value.clone());
            recent.truncate(RECENT_MAX);
        }
        *self.now.lock_safe() = Some(code);
    }

    /// The code to show, while it is still worth typing.
    pub fn current(&self, now: i64) -> Option<Code> {
        self.now.lock_safe().clone().filter(|c| now - c.at < LIFE_MS)
    }

    /// Hands the code over once: copied, it leaves the pill.
    fn take(&self, now: i64) -> Option<Code> {
        self.now.lock_safe().take().filter(|c| now - c.at < LIFE_MS)
    }

    pub fn clear(&self) {
        *self.now.lock_safe() = None;
    }

    /// Whether copied text is one of the latest codes, spaces and hyphens aside.
    pub fn is_code(&self, text: &str) -> bool {
        // A code is short; a long copy is not worth going through.
        if text.len() > 32 {
            return false;
        }
        let bare: String = text.chars().filter(|c| c.is_alphanumeric()).collect();
        !bare.is_empty() && self.recent.lock_safe().contains(&bare)
    }
}

/// The newest message with a code in it.
pub fn newest(mails: &[Mail]) -> Option<Code> {
    mails
        .iter()
        .filter_map(|m| Some((m, super::code::find(&m.subject, &m.snippet)?)))
        .max_by_key(|(m, _)| m.date)
        .map(|(m, value)| Code { value, from: m.from.clone(), at: m.date })
}

/// Copies what the pill shows; Rust writes it, so the page never needs clipboard access.
#[tauri::command(async)]
pub fn gmail_code_copy(app: AppHandle, codes: State<'_, GmailCodes>) -> Result<()> {
    let code = codes.take(now_ms()).ok_or(AppError::NotFound)?;
    if let Err(e) = app.clipboard().write_text(code.value.clone()) {
        codes.arrived(code);
        return Err(AppError::Io(e.to_string()));
    }
    Ok(())
}

/// Only read when it can be shown: option on, vault open and a pill that shows one thing at a time.
fn wanted(app: &AppHandle) -> bool {
    let cfg = app.state::<crate::strip::StripState>().cfg();
    app.state::<GmailAlerts>().choices().codes
        && app.state::<AppState>().is_unlocked()
        && cfg.enabled
        && cfg.mode == crate::strip::Mode::One
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("gmail-codes", move || {
        let mut read: HashSet<String> = HashSet::new();
        let mut seen = crate::resilient::wake_revision();
        loop {
            if !wanted(&app) {
                app.state::<GmailCodes>().clear();
                read.clear();
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            let state = app.state::<AppState>();
            // Offline or signed out: the next reading tries again, and the Gmail tab is the one that says why.
            if let Ok(token) = crate::google::token::fresh(&state) {
                if let Ok(mails) = super::since(&token, (now_ms() - LIFE_MS) / 1000, &mut read) {
                    if let Some(code) = newest(&mails) {
                        app.state::<GmailCodes>().arrived(code);
                    }
                }
            }
            seen = crate::resilient::wait_watchers(seen, Some(TICK));
        }
    });
}

#[cfg(test)]
#[path = "code_watch_tests.rs"]
mod tests;
