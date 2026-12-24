//! Runs the routines set to run alone. Same clock rules as the reminders: with the app closed, the machine asleep or
//! the vault locked at that time, the run is lost, never done late; the card then offers to run it by hand.
use std::time::Duration;

use chrono::Local;
use tauri::{AppHandle, Manager};

use super::actions::Book;
use super::rule::format_day;
use super::run::{run_in_app, Pick, Runs};
use crate::error::Result;
use crate::lang::tr;
use crate::model::Task;
use crate::task::reminder::{key, Memory};
use crate::vault::AppState;

const TICK: Duration = Duration::from_secs(20);

/// Of the tasks with a time today, the routines this machine runs alone.
pub fn automatic(tasks: Vec<Task>, book: &Book) -> Vec<Task> {
    let wanted = |t: &Task| {
        let settings = t.series.as_ref().and_then(|s| book.routines.get(s));
        settings.is_some_and(|s| s.auto && s.last_auto != key(t))
            && t.subtasks.iter().any(|s| !s.done && book.actions.contains_key(&s.id))
    };
    tasks.into_iter().filter(wanted).collect()
}

/// Marked before it runs: a crash in the middle must not call the same webhook again on the next start.
fn start(app: &AppHandle, task: &Task, series: &str) -> Result<()> {
    let mark = key(task);
    app.state::<Runs>().update(&app.state::<AppState>(), |book| {
        book.routines.entry(series.to_string()).or_default().last_auto = mark;
    })?;
    let last = run_in_app(app, series, &task.day, Pick::Clock)?;
    let failed = last.results.iter().filter(|r| !r.ok).count();
    if failed > 0 {
        let body = format!("{}: {failed} {}", task.title, tr("com falha", "failed"));
        crate::notification::notify_os(app, tr("Rotina", "Routine"), &body);
    }
    Ok(())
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
                        std::thread::spawn(move || {
                            let series = task.series.clone().unwrap_or_default();
                            if let Err(e) = start(&app, &task, &series) {
                                eprintln!("rotina nao rodou: {e}");
                            }
                        });
                    }
                }
                _ => memory.lock(),
            }
            std::thread::sleep(TICK);
        }
    });
}

/// Its time today is gone and the actions are still waiting: the card says so and leaves the choice to the person.
pub fn is_late(task: &Task, book: &Book) -> bool {
    let now = Local::now().naive_local();
    let past = task.day == format_day(now.date())
        && task.reminder_time.as_deref().is_some_and(|t| t < now.format("%H:%M").to_string().as_str());
    past && !automatic(vec![task.clone()], book).is_empty()
}
