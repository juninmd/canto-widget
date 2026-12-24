//! Runs the routines set to run alone. Same clock rules as the reminders: with the app closed, the machine asleep or
//! the vault locked at that time, the run is lost, never done late; the card then offers to run it by hand.
use std::time::Duration;

use chrono::{Local, NaiveDateTime, TimeZone};
use tauri::{AppHandle, Manager};

use super::actions::{Book, Settings};
use super::cmd::already_running;
use super::rule::format_day;
use super::run::{run_in_app, LastRun, Pick};
use crate::error::Result;
use crate::lang::tr;
use crate::model::Task;
use crate::task::reminder::Memory;
use crate::vault::AppState;

const TICK: Duration = Duration::from_secs(20);

/// Actions still to do today.
fn waiting<'a>(t: &'a Task, book: &'a Book) -> impl Iterator<Item = &'a str> {
    t.subtasks.iter().filter(|s| !s.done && book.actions.contains_key(&s.id)).map(|s| s.id.as_str())
}

fn runs_alone<'a>(t: &Task, book: &'a Book) -> Option<&'a Settings> {
    t.series.as_ref().and_then(|s| book.routines.get(s)).filter(|s| s.auto && !s.paused && !t.rule().is_none())
}

/// Of the tasks with a time today, the routines this machine runs alone, at the time agreed to in the form.
pub fn automatic(tasks: Vec<Task>, book: &Book) -> Vec<Task> {
    let wanted = |t: &Task| {
        runs_alone(t, book).is_some_and(|s| s.last_auto != t.day && s.time == t.reminder_time)
            && waiting(t, book).next().is_some()
    };
    tasks.into_iter().filter(wanted).collect()
}

/// A run by hand may be going at this very minute: wait for it instead of losing the day.
const BUSY_WAIT: Duration = Duration::from_secs(5);
const BUSY_TRIES: u32 = 24;

fn start(app: &AppHandle, task: &Task, series: &str) -> Result<LastRun> {
    for _ in 0..BUSY_TRIES {
        if let Some(last) = run_in_app(app, series, &task.day, Pick::Clock)? {
            return Ok(last);
        }
        std::thread::sleep(BUSY_WAIT);
    }
    Err(already_running())
}

/// The person is not looking at the tab when the clock starts it: anything but a full success is said out loud.
fn start_and_tell(app: &AppHandle, task: &Task) {
    let series = task.series.clone().unwrap_or_default();
    let trouble = match start(app, task, &series) {
        Ok(last) => match last.results.iter().filter(|r| !r.ok).count() {
            0 => return,
            n => format!("{n} {}", tr("com falha", "failed")),
        },
        Err(_) => tr("não rodou", "did not run").to_string(),
    };
    crate::notification::notify_os(app, tr("Rotina", "Routine"), &format!("{}: {trouble}", task.title));
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("routine-run", move || {
        let mut memory = Memory::default();
        loop {
            let state = app.state::<AppState>();
            match state.is_unlocked().then(|| state.routine_book()) {
                Some(Ok(book)) if book.routines.values().any(|s| s.auto) => {
                    let tasks = |day: &str| automatic(super::reminders_for(&state, day).unwrap_or_default(), &book);
                    for task in memory.tick(Local::now().naive_local(), 0, tasks) {
                        let app = app.clone();
                        // Its own thread: a webhook that hangs must not delay another routine of the same minute.
                        std::thread::spawn(move || start_and_tell(&app, &task));
                    }
                }
                _ => memory.lock(),
            }
            std::thread::sleep(TICK);
        }
    });
}

/// Its time today is gone and some action was never tried: the card says so and leaves the choice to the person.
pub fn is_late(task: &Task, book: &Book, now: NaiveDateTime) -> bool {
    let past = task.day == format_day(now.date())
        && task.reminder_time.as_deref().is_some_and(|t| t < now.format("%H:%M").to_string().as_str());
    let Some(settings) = runs_alone(task, book).filter(|_| past) else { return false };
    let tried = settings.last_run.as_ref().filter(|run| local_day(run.at) == task.day);
    let untried = |step: &str| !tried.is_some_and(|run| run.results.iter().any(|r| r.step == step));
    waiting(task, book).any(untried)
}

fn local_day(ms: i64) -> String {
    Local.timestamp_millis_opt(ms).earliest().map(|d| format_day(d.date_naive())).unwrap_or_default()
}

#[cfg(test)]
#[path = "watch_tests.rs"]
mod tests;
