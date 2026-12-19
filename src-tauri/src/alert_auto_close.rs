//! Auto-close of the alert pop-up, enforced by Rust: on macOS the alert window is an unfocused,
//! non-activating WKWebView window, and its JavaScript timers are suspended by WebKit, so the
//! `useAutoClose` timer in the page never fired there. Rust owns the deadlines and dismisses the cards
//! through the same queue and log as a manual close; the page still draws the countdown bar.
use std::collections::HashMap;
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::Deserialize;
use tauri::{AppHandle, Manager, State};

use crate::error::{AppError, Result};
use crate::resilient::LockExt;
use crate::window;

/// Same ceilings the webview command accepts; the settings offer 5 s to 5 min.
pub const MAX_SECONDS: u64 = 24 * 60 * 60;
const MAX_CARDS: usize = 64;
const MAX_ID: usize = 512;
const TICK: Duration = Duration::from_millis(100);

#[derive(Clone, Debug, PartialEq, Eq, Deserialize)]
pub struct CardSpec {
    pub id: String,
    pub events: Vec<String>,
}

struct Card {
    id: String,
    events: Vec<String>,
    /// Active (unpaused) time since the state was created when the card first appeared.
    born: Duration,
}

struct Inner {
    origin: Instant,
    paused_total: Duration,
    paused_since: Option<Instant>,
    enabled: bool,
    seconds: u64,
    paused: bool,
    cards: Vec<Card>,
}

impl Default for Inner {
    fn default() -> Self {
        Self {
            origin: Instant::now(),
            paused_total: Duration::ZERO,
            paused_since: None,
            enabled: false,
            seconds: 0,
            paused: false,
            cards: Vec::new(),
        }
    }
}

/// The timeout in milliseconds, or `None` when auto-close is off (disabled or a zero duration).
pub fn timeout_ms(enabled: bool, seconds: u64) -> Option<u64> {
    (enabled && seconds > 0).then(|| seconds.saturating_mul(1000))
}

pub fn valid(seconds: u64, cards: &[CardSpec]) -> bool {
    let id_ok = |id: &str| !id.is_empty() && id.len() <= MAX_ID;
    seconds <= MAX_SECONDS
        && cards.len() <= MAX_CARDS
        && cards.iter().all(|c| id_ok(&c.id) && c.events.iter().all(|e| id_ok(e)))
}

pub struct AutoCloseState {
    inner: Mutex<Inner>,
}

impl Default for AutoCloseState {
    fn default() -> Self {
        Self { inner: Mutex::new(Inner::default()) }
    }
}

impl Inner {
    fn active_at(&self, now: Instant) -> Duration {
        let end = self.paused_since.unwrap_or(now);
        end.saturating_duration_since(self.origin).saturating_sub(self.paused_total)
    }
}

impl AutoCloseState {
    /// Mirrors the cards on screen and the current settings. Existing cards keep their birth time; new ones
    /// start now (while paused, the active clock is frozen); cards no longer on screen are forgotten.
    pub fn sync_at(&self, now: Instant, enabled: bool, seconds: u64, paused: bool, specs: Vec<CardSpec>) {
        let mut inner = self.inner.lock_safe();
        if paused != inner.paused {
            if paused {
                inner.paused_since = Some(now);
            } else if let Some(since) = inner.paused_since.take() {
                inner.paused_total = inner.paused_total.saturating_add(now.saturating_duration_since(since));
            }
            inner.paused = paused;
        }
        inner.enabled = enabled;
        inner.seconds = seconds;
        if timeout_ms(enabled, seconds).is_none() {
            inner.cards.clear();
            return;
        }
        let active_now = inner.active_at(now);
        let mut old: HashMap<String, Card> = inner.cards.drain(..).map(|c| (c.id.clone(), c)).collect();
        inner.cards = specs
            .into_iter()
            .map(|spec| {
                let born = old.remove(&spec.id).map_or(active_now, |c| c.born);
                Card { id: spec.id, events: spec.events, born }
            })
            .collect();
    }

    /// Cards whose time ran out; they leave the state so each card closes only once.
    pub fn take_due(&self, now: Instant) -> Vec<CardSpec> {
        let mut inner = self.inner.lock_safe();
        let Some(ms) = timeout_ms(inner.enabled, inner.seconds) else { return Vec::new() };
        if inner.paused {
            return Vec::new();
        }
        let elapsed = inner.active_at(now);
        let timeout = Duration::from_millis(ms);
        let mut due = Vec::new();
        let mut keep = Vec::with_capacity(inner.cards.len());
        for card in inner.cards.drain(..) {
            if elapsed.saturating_sub(card.born) >= timeout {
                due.push(CardSpec { id: card.id, events: card.events });
            } else {
                keep.push(card);
            }
        }
        inner.cards = keep;
        due
    }
}

/// Syncs the setting and the visible cards from the alert page. `seconds == 0` or `enabled == false`
/// turns auto-close off instead of expiring immediately.
#[tauri::command]
pub fn alert_auto_close_sync(
    state: State<'_, AutoCloseState>,
    enabled: bool,
    seconds: u64,
    paused: bool,
    cards: Vec<CardSpec>,
) -> Result<()> {
    if !valid(seconds, &cards) {
        return Err(AppError::Config("configuração de fechamento automático inválida".into()));
    }
    state.sync_at(Instant::now(), enabled, seconds, paused, cards);
    Ok(())
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("alert-auto-close", move || loop {
        std::thread::sleep(TICK);
        for card in app.state::<AutoCloseState>().take_due(Instant::now()) {
            for id in card.events {
                if let Some(item) = window::take_alert(&app, &id) {
                    crate::alert_log::record(&app, item, crate::alert_log::Outcome::Closed);
                }
            }
        }
    });
}

#[cfg(test)]
#[path = "alert_auto_close_tests.rs"]
mod tests;
