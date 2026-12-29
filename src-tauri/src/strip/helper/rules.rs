//! When the bird speaks and what it offers. Pure: the clock, the lists and the forecast come from the watcher.
use chrono::{Duration, NaiveDateTime, Timelike};
use serde::Serialize;

use crate::calendar::AgendaItem;
use crate::model::{Priority, Task};
use crate::strip::snapshot::ms;
use crate::tray_live::NextTask;
use crate::weather::{Hour, RAIN_CHANCE};

const MIN_MS: i64 = 60_000;
/// Less than this before the next event is no time to start anything.
const FREE_MIN: i64 = 5;
const PICKS: usize = 3;
/// Straight time at the computer that calls for a pause, and how long away counts as one.
pub const LONG_MS: i64 = 90 * MIN_MS;
const AWAY_MS: i64 = 5 * MIN_MS;
/// How far ahead of an appointment its rain is worth saying.
const RAIN_AHEAD_MS: i64 = 3 * 60 * MIN_MS;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Pick {
    pub id: String,
    pub title: String,
    /// What is left of the estimate, in minutes.
    pub left_min: Option<i64>,
    pub estimate_min: Option<u32>,
    pub tracked_secs: u32,
    pub high: bool,
    /// From a day before today.
    pub late: bool,
}

/// The time until the next event; `None` during one. `until` is empty with nothing else ahead.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Free {
    pub until: Option<i64>,
}

fn attends(e: &AgendaItem) -> bool {
    !e.all_day && e.response != "declined"
}

pub fn free(items: &[AgendaItem], now: i64) -> Option<Free> {
    let spans = items.iter().filter(|e| attends(e)).filter_map(|e| Some((ms(&e.start)?, ms(&e.end)?)));
    let mut until = None;
    for (start, _) in spans.filter(|(_, end)| *end > now) {
        if start <= now {
            return None;
        }
        until = Some(until.map_or(start, |u: i64| u.min(start)));
    }
    until.is_none_or(|u| u - now >= FREE_MIN * MIN_MS).then_some(Free { until })
}

/// Open tasks that fit in the time left, the best first. One set for later today waits for its time.
pub fn picks(tasks: &[Task], today: &str, now: NaiveDateTime, now_ms: i64, free: Free) -> Vec<Pick> {
    let clock = now.format("%H:%M").to_string();
    let room = free.until.map(|u| (u - now_ms) / MIN_MS);
    let left = |t: &Task| t.estimate_min.map(|e| (i64::from(e) - i64::from(t.tracked_secs / 60)).max(FREE_MIN));
    let mut fit: Vec<&Task> = tasks
        .iter()
        .filter(|t| !t.done && !t.hidden() && (t.day == today || (t.day.as_str() < today && t.series.is_none())))
        .filter(|t| t.day != today || t.reminder_time.as_deref().is_none_or(|at| at <= clock.as_str()))
        .filter(|t| left(t).zip(room).is_none_or(|(need, room)| need <= room))
        .collect();
    let rank = |t: &Task| match t.priority {
        Some(Priority::High) => 0,
        Some(Priority::Medium) | None => 1,
        Some(Priority::Low) => 2,
    };
    fit.sort_by_key(|t| (rank(t), t.day != today, t.reminder_time.is_none(), t.order.unwrap_or(t.created_at)));
    fit.into_iter()
        .take(PICKS)
        .map(|t| Pick {
            id: t.id.clone(),
            title: t.title.clone(),
            left_min: left(t),
            estimate_min: t.estimate_min,
            tracked_secs: t.tracked_secs,
            high: t.priority == Some(Priority::High),
            late: t.day != today,
        })
        .collect()
}

/// How long the person has been at the computer without a pause.
#[derive(Debug, Default)]
pub struct Stretch {
    since: Option<i64>,
    seen: i64,
}

impl Stretch {
    /// One look. An unknown idle time, a pause or a gap (the computer slept) starts over.
    pub fn look(&mut self, now: i64, idle_secs: Option<u64>) -> Option<i64> {
        let away = idle_secs.is_none_or(|s| s as i64 * 1000 >= AWAY_MS);
        if away || !(0..AWAY_MS).contains(&(now - self.seen)) {
            self.since = None;
        }
        self.seen = now;
        if away {
            return None;
        }
        let since = *self.since.get_or_insert(now);
        (now - since >= LONG_MS).then_some(since)
    }
}

/// The rain that catches an appointment with an address.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Rain {
    pub title: String,
    pub place: String,
    pub start_ms: i64,
    /// Local "HH:MM" of the wet hours.
    pub from: String,
    pub to: String,
    pub chance: u8,
}

/// Appointments soon enough and outside: with an address, not a link, and no video call.
pub fn outside(items: &[AgendaItem], now: i64) -> impl Iterator<Item = (&AgendaItem, i64, i64)> {
    items
        .iter()
        .filter(|e| attends(e) && e.meet.is_empty() && !e.location.trim().is_empty() && !e.location.contains("://"))
        .filter_map(|e| Some((e, ms(&e.start)?, ms(&e.end)?)))
        .filter(move |(_, start, _)| (1..=RAIN_AHEAD_MS).contains(&(start - now)))
}

/// Wet hours that touch the hour before the appointment (the way there) or the appointment itself.
pub fn rain(items: &[AgendaItem], hours: &[Hour], now: i64, local: impl Fn(i64) -> NaiveDateTime) -> Option<Rain> {
    let parsed: Vec<Option<NaiveDateTime>> =
        hours.iter().map(|h| NaiveDateTime::parse_from_str(&h.at, "%Y-%m-%dT%H:%M").ok()).collect();
    let hour = Duration::hours(1);
    let now_hour = local(now).with_minute(0)?.with_second(0)?.with_nanosecond(0)?;
    outside(items, now).find_map(|(e, start, end)| {
        let (from, to) = (local(start) - hour, local(end));
        let wet = |h: &Hour| h.rain >= RAIN_CHANCE;
        let hit =
            hours.iter().zip(&parsed).position(|(h, at)| wet(h) && at.is_some_and(|t| t + hour > from && t < to))?;
        let first = hit - hours[..hit].iter().rev().take_while(|h| wet(h)).count();
        let len = hours[first..].iter().take_while(|h| wet(h)).count();
        let last = first + len - 1;
        // Rain already falling is told from now, not from last night.
        let begins = parsed[first]?.max(now_hour);
        Some(Rain {
            title: e.title.clone(),
            place: e.location.clone(),
            start_ms: start,
            from: begins.format("%H:%M").to_string(),
            to: (parsed[last]? + hour).format("%H:%M").to_string(),
            chance: hours[first..=last].iter().map(|h| h.rain).max()?,
        })
    })
}

/// The day in numbers, and what may go to tomorrow: an instance of a series stays on its day.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Close {
    pub done: usize,
    pub open: Vec<NextTask>,
}

pub fn close(tasks: &[Task], today: &str, hour: u32, day_end: u8) -> Option<Close> {
    if hour < u32::from(day_end) {
        return None;
    }
    let of_day = || tasks.iter().filter(|t| t.day == today && !t.hidden());
    let done = of_day().filter(|t| t.done).count();
    let open: Vec<NextTask> = of_day()
        .filter(|t| !t.done && t.series.is_none())
        .map(|t| NextTask { id: t.id.clone(), title: t.title.clone() })
        .collect();
    (done > 0 || !open.is_empty()).then_some(Close { done, open })
}
