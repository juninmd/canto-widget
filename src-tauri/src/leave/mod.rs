//! "Saia às": for a meeting with a street address, when to leave so as to arrive in time, from the live travel time
//! of the Mapa tab. Opt-in and only with a TomTom key and a starting point; addresses and times stay in RAM.
pub mod cmd;
pub mod watch;

use crate::resilient::LockExt;
use std::collections::{HashMap, HashSet};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};

use crate::traffic::{self, feed, search, Spot, TrafficConfig};

pub const MAX_BUFFER_MIN: u32 = 60;
/// Farthest a geocoded address may be from the starting point: past it the search matched some other place.
pub const MAX_KM: f64 = 200.0;
/// How long before the start a meeting is worth routing.
pub const LOOKAHEAD_MS: i64 = 3 * 60 * 60_000;
/// A fresh travel time at most every five minutes per meeting keeps a working day well under TomTom's free tier.
pub const ETA_TTL_MS: i64 = 5 * 60_000;
const MAX_REMEMBERED: usize = 100;
const NOT_PLACES: [&str; 9] = ["://", "zoom", "teams", "meet.", "webex", "hangouts", "online", "remot", "virtual"];

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct LeavePrefs {
    pub on: bool,
    /// Minutes to arrive ahead of the start.
    pub buffer_min: u32,
}

impl Default for LeavePrefs {
    fn default() -> Self {
        Self { on: false, buffer_min: 10 }
    }
}

impl LeavePrefs {
    pub fn clean(self) -> Self {
        Self { on: self.on, buffer_min: self.buffer_min.min(MAX_BUFFER_MIN) }
    }
}

/// Whether an event's location reads as somewhere to go: not empty, not a video-call room or link.
pub fn is_place(location: &str) -> bool {
    let l = location.trim().to_lowercase();
    !l.is_empty() && l.len() <= 200 && !NOT_PLACES.iter().any(|w| l.contains(w))
}

/// When to leave, in ms: the start minus the drive minus the margin.
pub fn leave_at(start_ms: i64, minutes: u32, buffer_min: u32) -> i64 {
    start_ms - (i64::from(minutes) + i64::from(buffer_min)) * 60_000
}

/// Rings from the leaving time until the meeting starts; a late look still gets one warning, never after the start.
pub fn should_ring(now: i64, start_ms: i64, leave_ms: i64) -> bool {
    now >= leave_ms && now < start_ms
}

/// "14:30" out of an RFC 3339 start, read as written: the offset is the event's own, so no timezone guess is needed.
pub fn clock_of(start: &str) -> String {
    start.get(11..16).unwrap_or_default().to_string()
}

pub fn message(title: &str, start: &str, minutes: u32) -> (String, String) {
    let head = crate::lang::tr("Saia agora", "Time to leave").to_string();
    let body = format!(
        "{title} · {} {} · {minutes} min",
        crate::lang::tr("começa às", "starts at"),
        clock_of(start)
    );
    (head, body)
}

/// What the watcher and the Agenda chip share, so a place is searched once and a route read once per five minutes.
#[derive(Default)]
pub struct LeaveState {
    spots: Mutex<HashMap<String, Option<Spot>>>,
    etas: Mutex<HashMap<String, (i64, u32)>>,
    rung: Mutex<HashSet<String>>,
}

impl LeaveState {
    /// Drops every address and time, on lock or when the place changes.
    pub fn clear(&self) {
        self.spots.lock_safe().clear();
        self.etas.lock_safe().clear();
    }

    /// True the first time an event rings.
    pub fn first_ring(&self, id: &str) -> bool {
        let mut rung = self.rung.lock_safe();
        if rung.len() >= MAX_REMEMBERED * 5 {
            rung.clear();
        }
        rung.insert(id.to_string())
    }

    pub fn rung(&self, id: &str) -> bool {
        self.rung.lock_safe().contains(id)
    }

    fn spot(&self, cfg: &TrafficConfig, origin: &Spot, location: &str) -> Option<Spot> {
        if let Some(known) = self.spots.lock_safe().get(location) {
            return known.clone();
        }
        let found = feed::client()
            .and_then(|c| search::search(&c, &cfg.api_key, location, Some(origin)))
            .ok()
            .and_then(|list| list.into_iter().next())
            .filter(|s| traffic::km_between((origin.lat, origin.lon), (s.lat, s.lon)) <= MAX_KM);
        let mut spots = self.spots.lock_safe();
        if spots.len() >= MAX_REMEMBERED {
            spots.clear();
        }
        spots.insert(location.to_string(), found.clone());
        found
    }

    /// Minutes by car from the starting point to the address with today's traffic; `None` when anything is missing.
    pub fn minutes(&self, cfg: &TrafficConfig, location: &str, now: i64) -> Option<u32> {
        let origin = cfg.origin.as_ref()?;
        if cfg.api_key.is_empty() || !is_place(location) {
            return None;
        }
        if let Some((at, min)) = self.etas.lock_safe().get(location) {
            if now >= *at && now - *at < ETA_TTL_MS {
                return Some(*min);
            }
        }
        let to = self.spot(cfg, origin, location)?;
        let client = feed::client().ok()?;
        let minutes = feed::route(&client, &cfg.api_key, origin, &to, "now", false).ok()?.minutes;
        let mut etas = self.etas.lock_safe();
        if etas.len() >= MAX_REMEMBERED {
            etas.clear();
        }
        etas.insert(location.to_string(), (now, minutes));
        Some(minutes)
    }
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
