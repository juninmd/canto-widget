//! Changes that touch both places a routine lives in: the synced vault and this machine's sealed book.
use std::collections::{HashMap, HashSet};

use super::actions::Action;
use super::draft::{apply, resolve, Draft};
use super::edit;
use super::run::Runs;
use crate::commands::new_id;
use crate::error::Result;
use crate::model::{now_ms, Task, VaultData};
use crate::resilient::LockExt;
use crate::trash::Removed;
use crate::vault::AppState;

pub fn vault(state: &AppState, f: impl FnOnce(&mut VaultData) -> Result<()>) -> Result<()> {
    let mut result = Ok(());
    state.mutate_if(|d| {
        result = f(d);
        result.is_ok()
    })?;
    result
}

/// Ids from the webview count only when they are steps of this very routine, once each: another one would inherit the
/// address and the secret saved for a different step.
fn own_ids(draft: &mut Draft, own: &[String]) {
    let mut seen = HashSet::new();
    for step in &mut draft.steps {
        let kept = step.id.take().filter(|id| own.contains(id) && seen.insert(id.clone()));
        step.id = Some(kept.unwrap_or_else(new_id));
    }
}

/// Everything is checked before anything is written. A new routine writes its actions first (alone they do nothing),
/// so a failure never leaves a routine that a second "Salvar" would duplicate.
pub fn save(
    state: &AppState,
    runs: &Runs,
    series: Option<String>,
    mut draft: Draft,
    auto: bool,
    today: &str,
) -> Result<()> {
    let _guard = runs.book.lock_safe();
    let mut book = state.routine_book()?;
    let own = match &series {
        Some(series) => state.read(|d| edit::step_ids(d, series, today))?,
        None => Vec::new(),
    };
    own_ids(&mut draft, &own);
    let known: HashSet<String> = book.programs().chain(runs.picked.lock_safe().iter().cloned()).collect();
    let mut actions: HashMap<String, Action> = HashMap::new();
    for step in &mut draft.steps {
        let id = step.id.clone().unwrap_or_default();
        if let Some(action) = step.action.take() {
            actions.insert(id.clone(), resolve(action, book.actions.get(&id), &known)?);
        }
    }
    apply(&mut Task::default(), &draft, now_ms())?;
    state.read(|d| book.prune(d))?;
    own.iter().for_each(|id| _ = book.actions.remove(id));
    let time = draft.time.clone().filter(|t| !t.is_empty());
    let auto = auto && !actions.is_empty() && time.is_some();
    book.actions.extend(actions);
    let id = series.clone().unwrap_or_else(new_id);
    let saved = book.routines.entry(id.clone()).or_default();
    (saved.auto, saved.time) = (auto, time);
    match series {
        Some(_) => {
            vault(state, |d| edit::save(d, &id, &draft, today, now_ms())).and_then(|_| state.save_routine_book(&book))
        }
        None => {
            state.save_routine_book(&book)?;
            vault(state, |d| edit::create(d, &id, &draft, today, now_ms()))
        }
    }
}

pub fn pause(state: &AppState, runs: &Runs, series: &str, paused: bool, today: &str) -> Result<()> {
    vault(state, |d| edit::pause(d, series, paused, today, now_ms()))?;
    runs.update(state, |book| {
        if let Some(saved) = book.routines.get_mut(series) {
            saved.paused = paused;
        }
    })
}

pub fn end(state: &AppState, runs: &Runs, series: &str, today: &str) -> Result<()> {
    let steps = state.read(|d| edit::step_ids(d, series, today))?;
    vault(state, |d| edit::end(d, series, today, now_ms()))?;
    runs.update(state, |book| {
        steps.iter().for_each(|id| _ = book.actions.remove(id));
        book.routines.remove(series);
    })
}

/// `item_delete` for the vault: a day skipped in Tarefas must not take the routine's last edit with it.
pub fn remove(state: &AppState, id: &str) -> Result<Option<Removed>> {
    let book = state.routine_book().unwrap_or_default();
    state.mutate(|d| {
        if book.knows(d, id) {
            edit::keep_going(d, id, now_ms());
        }
        d.remove(id, now_ms())
    })
}

#[cfg(test)]
#[path = "change_tests.rs"]
mod tests;
