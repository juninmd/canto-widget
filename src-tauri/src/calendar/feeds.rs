//! Other calendars, followed by address (`.ics`), read only. The address often is the secret, so the list is sealed and
//! the webview only sees the host; the events live in memory and go away at the lock.
use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};

use super::{ics, AgendaItem};
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::resilient::LockExt;
use crate::vault::AppState;

pub const AAD: &[u8] = b"canto.calendars.v1";
const MAX_FEEDS: usize = 10;
const REFRESH_MS: i64 = 15 * 60_000;
const RETRY_MS: i64 = 5 * 60_000;

pub fn path(dir: &Path) -> PathBuf {
    dir.join("calendarios.json")
}

pub(super) fn config(pt: &'static str, en: &'static str) -> AppError {
    AppError::Config(crate::lang::tr(pt, en).into())
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Feed {
    pub id: String,
    pub name: String,
    pub url: String,
    pub on: bool,
}

#[derive(Default)]
struct Reading {
    items: Vec<AgendaItem>,
    /// ms epoch of the last try and of the last one that worked; 0 for never.
    tried_at: i64,
    read_at: i64,
    error: String,
}

/// What the settings show; the address stays in Rust.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct View {
    pub id: String,
    pub name: String,
    pub host: String,
    pub on: bool,
    pub read_at: i64,
    pub error: String,
}

#[derive(Default)]
struct Inner {
    loaded: bool,
    feeds: Vec<Feed>,
    readings: HashMap<String, Reading>,
}

#[derive(Default)]
pub struct Feeds(Mutex<Inner>);

/// `webcal:` is only a hint to open a calendar program; the file itself comes over https.
pub fn address(raw: &str) -> Result<String> {
    let raw = raw.trim();
    let https =
        raw.split_once("://").filter(|(s, _)| s.eq_ignore_ascii_case("webcal") || s.eq_ignore_ascii_case("webcals"));
    let url =
        crate::web_url::parse_web_url(&https.map_or_else(|| raw.to_string(), |(_, rest)| format!("https://{rest}")))?;
    if url.scheme() != "https" {
        return Err(config("use um endereço https:// ou webcal://", "use an https:// or webcal:// address"));
    }
    Ok(url.into())
}

impl Feeds {
    pub fn ensure_loaded(&self, state: &AppState) -> Result<()> {
        let mut inner = self.0.lock_safe();
        if !inner.loaded {
            inner.feeds = state.sealed(&path(&state.dir), AAD)?.unwrap_or_default();
            inner.loaded = true;
        }
        Ok(())
    }

    pub fn reset(&self) {
        *self.0.lock_safe() = Inner::default();
    }

    pub fn views(&self) -> Vec<View> {
        let inner = self.0.lock_safe();
        let view = |f: &Feed| {
            let r = inner.readings.get(&f.id);
            View {
                id: f.id.clone(),
                name: f.name.clone(),
                host: crate::reads::host_of(&f.url).unwrap_or_default(),
                on: f.on,
                read_at: r.map_or(0, |r| r.read_at),
                error: r.map(|r| r.error.clone()).unwrap_or_default(),
            }
        };
        inner.feeds.iter().map(view).collect()
    }

    /// Refused before the network is asked, and again after: two adds may be under way.
    pub fn room_for(&self, url: &str) -> Result<()> {
        let inner = self.0.lock_safe();
        if inner.feeds.iter().any(|f| f.url == url) {
            return Err(config("este calendário já está na lista", "this calendar is already on the list"));
        }
        if inner.feeds.len() >= MAX_FEEDS {
            return Err(config("no máximo 10 calendários", "at most 10 calendars"));
        }
        Ok(())
    }

    /// Written before memory changes: a disk that refuses leaves the list as it was on both sides.
    fn change(&self, state: &AppState, f: impl FnOnce(&mut Vec<Feed>)) -> Result<()> {
        let mut inner = self.0.lock_safe();
        let mut next = inner.feeds.clone();
        f(&mut next);
        state.save_sealed(&path(&state.dir), AAD, &next)?;
        inner.readings.retain(|id, _| next.iter().any(|f| f.id == *id));
        inner.feeds = next;
        Ok(())
    }

    pub fn add(&self, state: &AppState, name: &str, url: String, read: ics::Parsed) -> Result<()> {
        self.room_for(&url)?;
        let host = crate::reads::host_of(&url).unwrap_or_default();
        let name =
            [name.trim(), read.name.as_str(), host.as_str()].into_iter().find(|n| !n.is_empty()).unwrap_or_default();
        let feed = Feed { id: crate::commands::new_id(), name: name.chars().take(60).collect(), url, on: true };
        let id = feed.id.clone();
        self.change(state, |feeds| feeds.push(feed))?;
        self.store(&id, Ok(read), now_ms());
        Ok(())
    }

    pub fn show(&self, state: &AppState, id: &str, on: bool) -> Result<()> {
        self.change(state, |feeds| feeds.iter_mut().filter(|f| f.id == id).for_each(|f| f.on = on))
    }

    pub fn remove(&self, state: &AppState, id: &str) -> Result<()> {
        self.change(state, |feeds| feeds.retain(|f| f.id != id))
    }

    /// A failed reading keeps the events of the last good one; a feed removed meanwhile takes nothing.
    pub(super) fn store(&self, id: &str, read: Result<ics::Parsed>, now: i64) {
        let mut inner = self.0.lock_safe();
        let Some(name) = inner.feeds.iter().find(|f| f.id == id).map(|f| f.name.clone()) else { return };
        let slot = inner.readings.entry(id.to_string()).or_default();
        slot.tried_at = now;
        match read {
            Ok(parsed) => {
                let own = |i: AgendaItem| AgendaItem { id: format!("ics:{id}:{}", i.id), calendar: name.clone(), ..i };
                *slot = Reading {
                    items: parsed.items.into_iter().map(own).collect(),
                    tried_at: now,
                    read_at: now,
                    error: String::new(),
                };
            }
            Err(e) => slot.error = e.to_string(),
        }
    }

    pub(super) fn due(&self, now: i64) -> Vec<Feed> {
        let inner = self.0.lock_safe();
        let waits = |f: &Feed| {
            inner
                .readings
                .get(&f.id)
                .is_some_and(|r| now - r.tried_at < if r.error.is_empty() { REFRESH_MS } else { RETRY_MS })
        };
        inner.feeds.iter().filter(|f| f.on && !waits(f)).cloned().collect()
    }

    pub(super) fn any_on(&self) -> bool {
        self.0.lock_safe().feeds.iter().any(|f| f.on)
    }

    pub(super) fn between(&self, from: DateTime<Utc>, to: DateTime<Utc>) -> Vec<AgendaItem> {
        let inner = self.0.lock_safe();
        let on = inner.feeds.iter().filter(|f| f.on).filter_map(|f| inner.readings.get(&f.id));
        on.flat_map(|r| &r.items).filter(|i| ics::overlaps(i, from, to)).cloned().collect()
    }
}

#[cfg(test)]
#[path = "feeds_tests.rs"]
mod tests;
