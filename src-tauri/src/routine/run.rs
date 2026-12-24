use std::collections::HashSet;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

use super::actions::{Action, Book};
use super::edit::{check, not_found, template};
use super::launch::Outcome;
use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::model::{now_ms, VaultData};
use crate::resilient::LockExt;
use crate::vault::AppState;

/// The UI already reloads its tasks on this one (`TASKS_CHANGED_EVENT` in `alertEvents.ts`).
const TASKS_CHANGED: &str = "canto://tasks-changed";

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct StepResult {
    pub step: String,
    pub ok: bool,
    pub detail: String,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
pub struct LastRun {
    pub at: i64,
    /// Started by the clock, not by the button.
    pub auto: bool,
    pub results: Vec<StepResult>,
}

#[derive(Default)]
pub struct Runs {
    /// Series running now: a second click, or the clock during a click, must not fire a webhook twice.
    active: Mutex<HashSet<String>>,
    /// Guards the read-change-write of the sealed book.
    pub book: Mutex<()>,
    /// Programs picked in the system's dialog since the app opened.
    pub picked: Mutex<HashSet<String>>,
}

impl Runs {
    pub fn update(&self, state: &AppState, change: impl FnOnce(&mut Book)) -> Result<()> {
        let _guard = self.book.lock_safe();
        let mut book = state.routine_book()?;
        change(&mut book);
        state.save_routine_book(&book)
    }
}

struct Active<'a>(&'a Runs, String);

impl Drop for Active<'_> {
    fn drop(&mut self) {
        self.0.active.lock_safe().remove(&self.1);
    }
}

#[derive(Debug, Clone, PartialEq)]
pub enum Pick {
    /// The button on the routine: what is left, or everything again once nothing is.
    Button,
    /// The clock: only what is left, so a step already done today is not repeated.
    Clock,
    Step(String),
}

/// The instance to check steps on, and each step's id with its action.
type Plan = (Option<String>, Vec<(String, Action)>);

/// Today's instance (when there is one) and the actions to do, in the order of the steps.
pub fn plan(d: &VaultData, book: &Book, series: &str, today: &str, pick: &Pick) -> Option<Plan> {
    let tasks = d.tasks.iter().filter(|t| t.series.as_deref() == Some(series));
    let now = template(tasks.clone(), today)?;
    let instance = tasks.clone().find(|t| t.day == today && !t.hidden());
    let all: Vec<(bool, String, Action)> = instance
        .unwrap_or(now)
        .subtasks
        .iter()
        .filter_map(|s| Some((s.done && instance.is_some(), s.id.clone(), book.actions.get(&s.id)?.clone())))
        .collect();
    let again = *pick == Pick::Button && all.iter().all(|(done, _, _)| *done);
    let wanted = |(done, id, _): &(bool, String, Action)| match pick {
        Pick::Step(step) => id == step,
        _ => again || !done,
    };
    let chosen = all.into_iter().filter(wanted).map(|(_, id, action)| (id, action)).collect();
    Some((instance.map(|t| t.id.clone()), chosen))
}

/// Results of a single step replace only that step's line.
pub fn merge(old: Option<LastRun>, new: LastRun, single: bool) -> LastRun {
    let Some(old) = old.filter(|_| single) else { return new };
    let kept = old.results.into_iter().filter(|r| !new.results.iter().any(|n| n.step == r.step));
    LastRun { results: kept.chain(new.results.clone()).collect(), ..new }
}

/// Runs the chosen actions one after the other. A step that worked is checked on today's list; one that failed stays
/// open and does not stop the next. `perform` is the seam the tests replace.
pub fn run(
    state: &AppState,
    runs: &Runs,
    (series, today): (&str, &str),
    pick: Pick,
    perform: impl Fn(&Action) -> Outcome,
) -> Result<LastRun> {
    if !runs.active.lock_safe().insert(series.to_string()) {
        return Err(AppError::Config(tr("esta rotina já está rodando", "this routine is already running").into()));
    }
    let _active = Active(runs, series.to_string());
    let book = state.routine_book()?;
    let (instance, steps) =
        state.in_background(|d| (plan(d, &book, series, today, &pick), false))?.ok_or_else(not_found)?;
    let results: Vec<StepResult> = steps
        .into_iter()
        .map(|(step, action)| {
            let outcome = perform(&action);
            let ok = outcome.is_ok();
            StepResult { step, ok, detail: outcome.unwrap_or_else(|e| e) }
        })
        .collect();
    let last = LastRun { at: now_ms(), auto: pick == Pick::Clock, results };
    if let Some(id) = instance {
        state.in_background(|d| {
            // The task may have been deleted while the actions ran.
            let marks = last.results.iter().filter(|r| r.ok);
            let marked = marks.filter(|r| check(d, &id, Some(&r.step), true, now_ms()).is_ok()).count();
            ((), marked > 0)
        })?;
    }
    runs.update(state, |book| {
        let saved = book.routines.entry(series.to_string()).or_default();
        saved.last_run = Some(merge(saved.last_run.take(), last.clone(), matches!(pick, Pick::Step(_))));
    })?;
    Ok(last)
}

pub fn run_in_app(app: &AppHandle, series: &str, today: &str, pick: Pick) -> Result<LastRun> {
    let (state, runs) = (app.state::<AppState>(), app.state::<Runs>());
    let last = run(&state, &runs, (series, today), pick, super::launch::perform)?;
    let _ = app.emit(TASKS_CHANGED, ());
    Ok(last)
}

#[cfg(test)]
#[path = "run_tests.rs"]
mod tests;
