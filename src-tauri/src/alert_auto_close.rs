//! Auto-close of the alert pop-up, enforced by Rust: hidden webviews suspend JS timers, so Rust owns the
//! deadlines and dismisses the cards through the same queue and log; the page still draws the countdown.
use std::collections::HashMap;
use std::sync::{Condvar, Mutex};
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
    changed: Condvar,
}

impl Default for AutoCloseState {
    fn default() -> Self {
        Self { inner: Mutex::new(Inner::default()), changed: Condvar::new() }
    }
}

impl Inner {
    fn active_at(&self, now: Instant) -> Duration {
        let end = self.paused_since.unwrap_or(now);
        end.saturating_duration_since(self.origin).saturating_sub(self.paused_total)
    }

    /// How long until the next card expires; `None` when disabled, paused or holding no cards (sleep until notified).
    fn next_wait(&self, now: Instant) -> Option<Duration> {
        let ms = timeout_ms(self.enabled, self.seconds)?;
        if self.paused || self.cards.is_empty() {
            return None;
        }
        let timeout = Duration::from_millis(ms);
        let elapsed = self.active_at(now);
        self.cards.iter().map(|card| timeout.saturating_sub(elapsed.saturating_sub(card.born))).min()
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
            self.changed.notify_all();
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
        self.changed.notify_all();
    }

    /// Forgets every card on the lock transition so nothing can close or repaint over the locked app.
    pub fn clear(&self) {
        self.inner.lock_safe().cards.clear();
        self.changed.notify_all();
    }

    /// Sleeps until the next deadline or a `sync_at` change; disabled/paused/empty sleeps until notified.
    fn wait_for_work(&self, now: Instant, cap: Option<Duration>) {
        let inner = self.inner.lock_safe();
        let Some(delay) = inner.next_wait(now) else {
            // Callers pass `cap` only in tests; production sleeps until `sync_at` notifies.
            let _guard = if let Some(cap) = cap {
                self.changed.wait_timeout(inner, cap).unwrap_or_else(|e| e.into_inner()).0
            } else {
                self.changed.wait(inner).unwrap_or_else(|e| e.into_inner())
            };
            return;
        };
        if delay.is_zero() {
            return;
        }
        let timeout = cap.map_or(delay, |c| delay.min(c));
        let _guard = self.changed.wait_timeout(inner, timeout).unwrap_or_else(|e| e.into_inner()).0;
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
        return Err(AppError::Config(
            crate::lang::tr("configuração de fechamento automático inválida", "invalid auto-close setting").into(),
        ));
    }
    state.sync_at(Instant::now(), enabled, seconds, paused, cards);
    Ok(())
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("alert-auto-close", move || {
        let state = app.state::<AutoCloseState>();
        loop {
            let now = Instant::now();
            let due = state.take_due(now);
            if due.is_empty() {
                state.wait_for_work(now, None);
                continue;
            }
            for card in due {
                for id in card.events {
                    if let Some(item) = window::take_alert(&app, &id) {
                        crate::alert_log::record(&app, item, crate::alert_log::Outcome::Closed);
                    }
                }
            }
        }
    });
}

#[cfg(test)]
#[path = "alert_auto_close_tests.rs"]
mod tests;
