//! Reading the other calendars on time and handing their events out next to the Google account's.
use std::sync::OnceLock;
use std::time::Duration;

use chrono::{DateTime, Utc};
use tauri::{AppHandle, Emitter, Manager};

use super::feeds::{config, Feeds};
use super::{ics, AgendaItem};
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::vault::AppState;

/// Told to every window when a calendar was read or changed, so an open agenda asks again.
pub const CHANGED_EVENT: &str = "canto://calendars";
const MAX_BYTES: u64 = 10 * 1024 * 1024;
const TICK: Duration = Duration::from_secs(60);
/// What is kept around today: the agenda walks by day and the report looks back.
const AROUND: chrono::Duration = chrono::Duration::days(400);

pub fn fetch(url: &str) -> Result<ics::Parsed> {
    use std::io::Read;
    static CLIENT: OnceLock<reqwest::blocking::Client> = OnceLock::new();
    let net = |e| AppError::Config(crate::error::net_text(e));
    let client = crate::net::shared(&CLIENT, || {
        crate::net::client_builder()
            .user_agent("canto-widget")
            .https_only(true)
            .redirect(reqwest::redirect::Policy::limited(5))
            .timeout(Duration::from_secs(20))
            .build()
    })
    .map_err(net)?;
    let res = client.get(url).send().map_err(net)?;
    if !res.status().is_success() {
        let said = crate::lang::tr("o endereço respondeu", "the address answered");
        return Err(AppError::Config(format!("{said} {}", res.status())));
    }
    let mut body = Vec::new();
    res.take(MAX_BYTES + 1).read_to_end(&mut body).map_err(|e| AppError::Io(e.to_string()))?;
    if body.len() as u64 > MAX_BYTES {
        return Err(config("o calendário passa de 10 MB", "the calendar is over 10 MB"));
    }
    let now = Utc::now();
    ics::parse(&String::from_utf8_lossy(&body), now - AROUND, now + AROUND).ok_or_else(|| {
        config("o endereço não devolveu um calendário .ics", "the address did not return an .ics calendar")
    })
}

/// The Google account and the other calendars together. Without a Google account the others are enough on their own.
pub fn agenda(app: &AppHandle, time_min: &str, time_max: &str, max_results: u32) -> Result<Vec<AgendaItem>> {
    with_others(app, time_min, time_max, |s| crate::cmd_extras::agenda(s, time_min, time_max, max_results))
}

pub fn with_others(
    app: &AppHandle,
    time_min: &str,
    time_max: &str,
    google: impl FnOnce(&AppState) -> Result<Vec<AgendaItem>>,
) -> Result<Vec<AgendaItem>> {
    let (state, feeds) = (app.state::<AppState>(), app.state::<Feeds>());
    feeds.ensure_loaded(&state)?;
    if !feeds.any_on() {
        return google(&state);
    }
    let time = |s: &str| {
        DateTime::parse_from_rfc3339(s).map(|t| t.to_utc()).map_err(|_| config("data inválida", "invalid date"))
    };
    let mut items = if state.drive_config()?.tokens.is_some() { google(&state)? } else { Vec::new() };
    items.extend(feeds.between(time(time_min)?, time(time_max)?));
    items.sort_by_key(ics::start_ms);
    Ok(items)
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("calendar-feeds", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            let (state, feeds) = (app.state::<AppState>(), app.state::<Feeds>());
            if !state.is_unlocked() {
                feeds.reset();
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            if feeds.ensure_loaded(&state).is_ok() {
                for feed in feeds.due(now_ms()) {
                    let read = fetch(&feed.url);
                    feeds.store(&feed.id, read, now_ms());
                    let _ = app.emit(CHANGED_EVENT, ());
                }
            }
            let wait = feeds.any_on().then_some(TICK);
            seen = crate::resilient::wait_watchers(seen, wait);
        }
    });
}
