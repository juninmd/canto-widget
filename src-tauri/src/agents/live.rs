//! What is known right now, in memory only: the sessions the tools told about and how much of each plan is used.
use std::collections::HashMap;
use std::sync::Mutex;

use serde::Serialize;

use super::note::{Event, Meter, Note};
use super::view::{AccountView, SessionView, View};
use super::Account;
use crate::resilient::LockExt;

const MIN: i64 = 60_000;
/// A session that died without saying so leaves the list after this long in silence.
const SILENT_MS: i64 = 60 * MIN;
/// How long "terminou" stays on the list, and how long the pill grows to say it.
const DONE_MS: i64 = 30 * MIN;
const DONE_PILL_MS: i64 = 60_000;
/// A note this old was left while Canto was closed: it is history, not news.
const STALE_MS: i64 = 10 * MIN;
/// Claude Code tells the same wait twice, a few seconds apart.
const SAME_WAIT_MS: i64 = 30_000;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize)]
#[serde(rename_all = "lowercase")]
pub enum State {
    Working,
    Waiting,
    Done,
}

#[derive(Debug, Clone, PartialEq)]
struct Session {
    account: String,
    project: String,
    state: State,
    at: i64,
    /// "Ver" was pressed on the pill: it stays on the list, without asking again.
    seen: bool,
}

#[derive(Debug, Clone, Default, PartialEq)]
struct Usage {
    meters: Vec<Meter>,
    /// ms epoch of the last try; 0 for never.
    tried_at: i64,
    error: String,
}

#[derive(Default)]
struct Inner {
    sessions: HashMap<(String, String), Session>,
    usage: HashMap<String, Usage>,
}

#[derive(Default)]
pub struct Live(Mutex<Inner>);

impl Live {
    pub fn reset(&self) {
        *self.0.lock_safe() = Inner::default();
    }

    pub fn forget(&self, account: &str) {
        let mut inner = self.0.lock_safe();
        inner.sessions.retain(|(a, _), _| a != account);
        inner.usage.remove(account);
    }

    /// The switch went off: what the hooks had told is dropped with them, and the usage stays.
    pub fn hush(&self, account: &str) {
        self.0.lock_safe().sessions.retain(|(a, _), _| a != account);
    }

    pub fn hear(&self, note: Note, now: i64) {
        let mut inner = self.0.lock_safe();
        if note.event == Event::Status {
            inner.usage.entry(note.account).or_default().meters = note.meters;
            return;
        }
        if now - note.at > STALE_MS {
            return;
        }
        let key = (note.account.clone(), note.session);
        let state = match note.event {
            Event::Prompt => State::Working,
            Event::Waiting => State::Waiting,
            Event::Done => State::Done,
            // It only ends a wait. A late one, after the end of the answer, must not bring the session back to work.
            Event::Tool => match inner.sessions.get(&key).map(|s| s.state) {
                Some(State::Done) => return,
                _ => State::Working,
            },
            Event::End | Event::Status => {
                // Closing the terminal right after an answer doesn't take the news of the answer away.
                if inner.sessions.get(&key).is_some_and(|s| s.state != State::Done) {
                    inner.sessions.remove(&key);
                }
                return;
            }
        };
        let told = inner.sessions.get(&key).filter(|s| s.state == State::Waiting && state == State::Waiting);
        if told.is_some_and(|s| note.at - s.at < SAME_WAIT_MS) {
            return;
        }
        let session = Session { account: note.account, project: note.project, state, at: note.at, seen: false };
        inner.sessions.insert(key, session);
    }

    pub fn measured(&self, account: &str, read: crate::error::Result<Vec<Meter>>, now: i64) {
        let mut inner = self.0.lock_safe();
        let usage = inner.usage.entry(account.into()).or_default();
        usage.tried_at = now;
        match read {
            Ok(meters) => (usage.meters, usage.error) = (meters, String::new()),
            Err(e) => usage.error = e.to_string(),
        }
    }

    pub fn tried_at(&self, account: &str) -> i64 {
        self.0.lock_safe().usage.get(account).map_or(0, |u| u.tried_at)
    }

    /// Last answer that ended on this account: usage moved, so it is worth asking again.
    pub fn done_at(&self, account: &str) -> i64 {
        let inner = self.0.lock_safe();
        let ended = inner.sessions.values().filter(|s| s.account == account && s.state == State::Done);
        ended.map(|s| s.at).max().unwrap_or(0)
    }

    pub fn seen(&self) {
        self.0.lock_safe().sessions.values_mut().for_each(|s| s.seen = true);
    }

    fn sessions(&self, now: i64) -> Vec<SessionView> {
        let mut inner = self.0.lock_safe();
        inner.sessions.retain(|_, s| now - s.at < if s.state == State::Done { DONE_MS } else { SILENT_MS });
        let view = |s: &Session| SessionView {
            account: s.account.clone(),
            project: s.project.clone(),
            state: s.state,
            at: s.at,
            news: !s.seen
                && match s.state {
                    State::Waiting => true,
                    State::Done => now - s.at < DONE_PILL_MS,
                    State::Working => false,
                },
        };
        let mut list: Vec<SessionView> = inner.sessions.values().map(view).collect();
        // Who waits first, then the newest; the project breaks a tie so the list doesn't dance.
        list.sort_by(|a, b| {
            let key = |s: &SessionView| (s.state != State::Waiting, -s.at);
            key(a).cmp(&key(b)).then_with(|| a.project.cmp(&b.project))
        });
        list
    }

    /// A window that already renewed says nothing until the tool is asked again.
    fn meters(&self, account: &str, now: i64) -> (Vec<Meter>, String) {
        let inner = self.0.lock_safe();
        let Some(usage) = inner.usage.get(account) else { return Default::default() };
        let current = usage.meters.iter().filter(|m| m.resets_at == 0 || m.resets_at > now).cloned().collect();
        (current, usage.error.clone())
    }

    pub fn view(&self, accounts: &[Account], now: i64) -> View {
        let one = |a: &Account| {
            let (meters, error) = self.meters(&a.id, now);
            AccountView::new(a, meters, error)
        };
        View { accounts: accounts.iter().map(one).collect(), sessions: self.sessions(now) }
    }
}

#[cfg(test)]
#[path = "live_tests.rs"]
mod tests;
