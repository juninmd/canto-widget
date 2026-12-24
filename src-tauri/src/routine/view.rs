use std::collections::HashMap;

use serde::Serialize;

use super::edit::template;
use super::instance_id;
use super::rule::{format_day, parse_day};
use crate::model::{ExtendedRepeat, Repeat, Subtask, Task, VaultData};

/// Four whole weeks on the card; streaks look further back.
const SHOWN_DAYS: usize = 28;
const STREAK_DAYS: usize = 366;

#[derive(Debug, Clone, Copy, Serialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum DayState {
    Done,
    Partial,
    Missed,
    /// Today, still to do.
    Open,
    /// Not a day of this routine: off its rule, paused or deleted.
    Off,
}

#[derive(Debug, Serialize, PartialEq)]
pub struct HistoryDay {
    pub day: String,
    pub state: DayState,
}

#[derive(Debug, Serialize)]
pub struct RoutineView {
    pub series: String,
    pub title: String,
    pub time: Option<String>,
    pub repeat: Option<Repeat>,
    pub extended_repeat: Option<ExtendedRepeat>,
    pub steps: Vec<Subtask>,
    pub estimate_min: Option<u32>,
    pub paused: bool,
    /// Today's instance; `None` when today is not one of its days.
    pub today: Option<Task>,
    pub next_day: Option<String>,
    /// Days of the routine done in a row; days off don't break it.
    pub streak: usize,
    pub best: usize,
    pub history: Vec<HistoryDay>,
}

pub fn is_done(t: &Task) -> bool {
    t.done || (!t.subtasks.is_empty() && t.subtasks.iter().all(|s| s.done))
}

fn state_of(t: &Task, is_today: bool) -> DayState {
    if is_done(t) {
        DayState::Done
    } else if t.paused {
        DayState::Off
    } else if is_today {
        DayState::Open
    } else if t.subtasks.iter().any(|s| s.done) {
        DayState::Partial
    } else {
        DayState::Missed
    }
}

/// Oldest first, ending today. A day with no instance is judged by the one before it, as `materialize` would.
fn history(tasks: &[&Task], deleted: &HashMap<String, i64>, series: &str, today: &str) -> Vec<HistoryDay> {
    let Some(end) = parse_day(today) else { return Vec::new() };
    let start = end - chrono::Days::new(STREAK_DAYS as u64 - 1);
    let by_day: HashMap<&str, &Task> = tasks.iter().map(|t| (t.day.as_str(), *t)).collect();
    let first = format_day(start);
    let mut last = tasks.iter().filter(|t| t.day < first).max_by(|a, b| a.day.cmp(&b.day)).copied();
    start
        .iter_days()
        .take(STREAK_DAYS)
        .map(format_day)
        .map(|day| {
            let state = match by_day.get(day.as_str()) {
                Some(t) => {
                    last = Some(t);
                    state_of(t, day == today)
                }
                None if deleted.contains_key(&instance_id(series, &day)) => DayState::Off,
                None if last.is_some_and(|t| t.continues_on(&day)) => DayState::Missed,
                None => DayState::Off,
            };
            HistoryDay { day, state }
        })
        .collect()
}

/// (current, best): days off and a today still open neither count nor break the run.
fn streaks(days: &[HistoryDay]) -> (usize, usize) {
    days.iter().fold((0, 0), |(run, best), d| match d.state {
        DayState::Done => (run + 1, best.max(run + 1)),
        DayState::Partial | DayState::Missed => (0, best),
        DayState::Open | DayState::Off => (run, best),
    })
}

fn view(tasks: &[&Task], d: &VaultData, series: &str, today: &str) -> Option<RoutineView> {
    let now = template(tasks.iter().copied(), today)?;
    // A last instance with an end and nothing after it is a routine that was deleted.
    if now.rule().is_none() || now.until.is_some() {
        return None;
    }
    let mut days = history(tasks, &d.deleted, series, today);
    let (streak, best) = streaks(&days);
    let today_task = tasks.iter().find(|t| t.day == today).filter(|t| !t.hidden()).map(|t| (*t).clone());
    let tomorrow = parse_day(today)?.succ_opt().map(format_day)?;
    let next_day = now.rule().days_from(&tomorrow).find(|day| !d.deleted.contains_key(&instance_id(series, day)));
    Some(RoutineView {
        series: series.to_string(),
        title: now.title.clone(),
        time: now.reminder_time.clone(),
        repeat: now.repeat,
        extended_repeat: now.extended_repeat.clone(),
        steps: now.subtasks.clone(),
        estimate_min: now.estimate_min,
        paused: now.paused,
        today: today_task,
        next_day,
        streak,
        best,
        history: days.split_off(days.len().saturating_sub(SHOWN_DAYS)),
    })
}

/// Every series that still repeats: open today first, then done today, other days and paused; each group by time.
pub fn list(d: &VaultData, today: &str) -> Vec<RoutineView> {
    let mut by_series: HashMap<&str, Vec<&Task>> = HashMap::new();
    for t in &d.tasks {
        if let Some(series) = t.series.as_deref() {
            by_series.entry(series).or_default().push(t);
        }
    }
    let mut out: Vec<RoutineView> =
        by_series.iter().filter_map(|(series, tasks)| view(tasks, d, series, today)).collect();
    let rank = |r: &RoutineView| match &r.today {
        _ if r.paused => 3,
        Some(t) => u8::from(is_done(t)),
        None => 2,
    };
    out.sort_by_cached_key(|r| {
        let time = r.time.clone().unwrap_or_else(|| "99:99".into());
        (rank(r), time, r.title.to_lowercase(), r.series.clone())
    });
    out
}

#[cfg(test)]
#[path = "view_tests.rs"]
mod tests;
