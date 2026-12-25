//! Recurring tasks. A routine is a series of tasks sharing `series`: one instance per day the rule applies on, so
//! its steps are subtasks, its alert is the task reminder and its history is the instances already there.
pub mod actions;
pub mod change;
pub mod cmd;
pub mod draft;
pub mod edit;
pub mod launch;
pub mod rule;
pub mod run;
pub mod schedule;
pub mod view;
pub mod watch;

use crate::error::Result;
use crate::model::{now_ms, Task, VaultData};
use crate::vault::AppState;
use rule::{parse_day, Rule};

pub use rule::weekday_of;
pub use schedule::{set_extended_repeat, set_schedule, validate_time};

impl VaultData {
    /// Open tasks of `day`, without those of a paused routine.
    pub fn open_on<'a>(&'a self, day: &'a str) -> impl Iterator<Item = &'a Task> {
        self.tasks.iter().filter(move |t| t.day == day && !t.done && !t.hidden())
    }
}

impl Task {
    /// Still open in a paused routine: out of the day's lists, counts and reminders until it resumes.
    pub fn hidden(&self) -> bool {
        self.paused && !self.done
    }

    /// Whether this instance, as the last one before `day`, still calls for one on it.
    pub fn continues_on(&self, day: &str) -> bool {
        !self.paused && self.until.as_deref().is_none_or(|end| day < end) && self.rule().applies_on(day)
    }

    pub fn rule(&self) -> Rule<'_> {
        Rule(self.repeat, self.extended_repeat.as_ref())
    }
}

pub fn instance_id(series: &str, day: &str) -> String {
    format!("{series}-{day}")
}

/// A fresh, open copy of `template` for `day`: same title, time and steps, nothing done yet. It keeps the template's stamp, so on
/// a merge a copy nobody touched never beats a change made to the same day on another machine.
pub fn instance(template: &Task, series: &str, day: &str, now: i64) -> Task {
    let mut next = Task {
        id: instance_id(series, day),
        day: day.to_string(),
        done: false,
        created_at: now,
        tracked_secs: 0,
        until: None,
        ..template.clone()
    };
    next.subtasks.iter_mut().for_each(|sub| sub.done = false);
    next
}

/// Deterministic id so two machines produce the same item, the merge doesn't duplicate, and a deleted instance's tombstone prevents it coming back.
pub fn materialize(d: &mut VaultData, day: &str, now: i64) -> usize {
    if parse_day(day).is_none() {
        return 0;
    }
    let mut latest: std::collections::HashMap<&str, &Task> = Default::default();
    let mut has_today = std::collections::HashSet::new();
    for t in &d.tasks {
        let Some(series) = t.series.as_deref() else { continue };
        if t.day.as_str() == day {
            has_today.insert(series);
        } else if t.day.as_str() < day && latest.get(series).is_none_or(|u| u.day < t.day) {
            latest.insert(series, t);
        }
    }
    let new_tasks: Vec<Task> = latest
        .into_iter()
        .filter(|(series, _)| !has_today.contains(series))
        .filter(|(_, t)| t.continues_on(day))
        .map(|(series, t)| instance(t, series, day, now))
        .filter(|t| !d.deleted.contains_key(&t.id))
        .collect();
    let n = new_tasks.len();
    d.tasks.extend(new_tasks);
    n
}

/// How many tasks on `day` are still open, recurring ones included.
pub fn open_count(state: &AppState, day: &str) -> Result<usize> {
    state.in_background(|d| {
        let created = materialize(d, day, now_ms());
        (d.open_on(day).count(), created > 0)
    })
}

/// Open tasks with a time on `day`, materializing the day's recurring instances first.
pub fn reminders_for(state: &AppState, day: &str) -> Result<Vec<Task>> {
    state.in_background(|d| {
        let created = materialize(d, day, now_ms());
        let list = d.open_on(day).filter(|t| t.reminder_time.is_some()).cloned().collect();
        (list, created > 0)
    })
}
