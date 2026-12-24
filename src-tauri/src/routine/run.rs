use std::collections::HashSet;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

use super::actions::{Action, Book};
use super::edit::{check, not_found, template};
use super::launch::Outcome;
use crate::error::Result;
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

    pub fn is_active(&self, series: &str) -> bool {
        self.active.lock_safe().contains(series)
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

/// The instance to check steps on, and the ids of the steps to run.
type Plan = (Option<String>, Vec<String>);

/// Today's instance (when there is one) and what to do, in the order of the steps.
pub fn plan(d: &VaultData, book: &Book, series: &str, today: &str, pick: &Pick) -> Option<Plan> {
    let tasks = d.tasks.iter().filter(|t| t.series.as_deref() == Some(series));
    let now = template(tasks.clone(), today)?;
    let instance = tasks.clone().find(|t| t.day == today && !t.hidden());
    let steps = instance.unwrap_or(now).subtasks.iter().filter(|s| book.actions.contains_key(&s.id));
    let all: Vec<(bool, &String)> = steps.map(|s| (s.done && instance.is_some(), &s.id)).collect();
    let again = *pick == Pick::Button && all.iter().all(|(done, _)| *done);
    let wanted = |(done, id): &&(bool, &String)| match pick {
        Pick::Step(step) => *id == step,
        _ => again || !done,
    };
    Some((instance.map(|t| t.id.clone()), all.iter().filter(wanted).map(|(_, id)| (*id).clone()).collect()))
}

/// Writes one step's answer at once: a lock or a crash in the middle must not make a webhook that worked run again.
fn record(
    state: &AppState,
    runs: &Runs,
    series: &str,
    instance: Option<&str>,
    fresh: bool,
    last: &LastRun,
) -> Result<()> {
    let Some(result) = last.results.last() else { return Ok(()) };
    if let Some(id) = instance.filter(|_| result.ok) {
        // The task may have been deleted while the action ran.
        state.in_background(|d| ((), check(d, id, Some(&result.step), true, now_ms()).is_ok()))?;
    }
    runs.update(state, |book| {
        let saved = book.routines.entry(series.to_string()).or_default();
        let mut results = saved.last_run.take().filter(|_| !fresh).map(|run| run.results).unwrap_or_default();
        results.retain(|r| r.step != result.step);
        results.push(result.clone());
        saved.last_run = Some(LastRun { results, ..last.clone() });
    })
}

/// Runs the chosen actions one after the other. A step that worked is checked on today's list; one that failed stays
/// open and does not stop the next. `None` when this routine is already running. `perform` is the seam for tests.
pub fn run(
    state: &AppState,
    runs: &Runs,
    (series, today): (&str, &str),
    pick: Pick,
    perform: impl Fn(&Action) -> Outcome,
) -> Result<Option<LastRun>> {
    if !runs.active.lock_safe().insert(series.to_string()) {
        return Ok(None);
    }
    let _active = Active(runs, series.to_string());
    let auto = pick == Pick::Clock;
    if auto {
        // Marked before it starts: a crash in the middle must not call the same webhooks again on the next start.
        runs.update(state, |book| book.routines.entry(series.to_string()).or_default().last_auto = today.into())?;
    }
    let book = state.routine_book()?;
    let (instance, steps) =
        state.in_background(|d| (plan(d, &book, series, today, &pick), false))?.ok_or_else(not_found)?;
    let single = matches!(pick, Pick::Step(_));
    let mut last = LastRun { at: now_ms(), auto, results: Vec::new() };
    for step in steps {
        // Read again each time: with the vault locked, or the step gone meanwhile, nothing else may run.
        let Ok(book) = state.routine_book() else { break };
        let Some(action) = book.actions.get(&step) else { continue };
        let outcome = perform(action);
        let ok = outcome.is_ok();
        let fresh = !single && last.results.is_empty();
        last.results.push(StepResult { step, ok, detail: outcome.unwrap_or_else(|e| e) });
        if record(state, runs, series, instance.as_deref(), fresh, &last).is_err() {
            break;
        }
    }
    Ok(Some(last))
}

pub fn run_in_app(app: &AppHandle, series: &str, today: &str, pick: Pick) -> Result<Option<LastRun>> {
    let (state, runs) = (app.state::<AppState>(), app.state::<Runs>());
    let last = run(&state, &runs, (series, today), pick, super::launch::perform);
    let _ = app.emit(TASKS_CHANGED, ());
    last
}

#[cfg(test)]
#[path = "run_tests.rs"]
mod tests;
