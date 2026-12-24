use std::collections::{HashMap, HashSet};

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, State};

use super::actions::{Action, ActionView, Book};
use super::draft::{resolve, Draft};
use super::edit;
use super::rule::parse_day;
use super::run::{run_in_app, LastRun, Pick, Runs};
use super::view::{self, RoutineView};
use super::watch::is_late;
use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::resilient::LockExt;
use crate::vault::AppState;

fn valid(today: &str) -> Result<()> {
    parse_day(today).map(|_| ()).ok_or_else(|| {
        AppError::Config(crate::lang::tr("data inválida, use YYYY-MM-DD", "invalid date, use YYYY-MM-DD").into())
    })
}

#[derive(Debug, Serialize)]
pub struct RoutineCard {
    #[serde(flatten)]
    routine: RoutineView,
    /// By step id; a step without one is checked by hand.
    actions: HashMap<String, ActionView>,
    auto: bool,
    late: bool,
    last_run: Option<LastRun>,
}

pub fn card(routine: RoutineView, book: &Book) -> RoutineCard {
    let settings = book.routines.get(&routine.series).cloned().unwrap_or_default();
    let steps = routine.steps.iter().chain(routine.today.iter().flat_map(|t| &t.subtasks));
    RoutineCard {
        actions: steps.filter_map(|s| Some((s.id.clone(), book.actions.get(&s.id)?.view()))).collect(),
        auto: settings.auto,
        late: routine.today.as_ref().is_some_and(|t| !t.done && is_late(t, book)),
        last_run: settings.last_run,
        routine,
    }
}

#[tauri::command(async)]
pub fn routines_list(state: State<'_, AppState>, today: String) -> Result<Vec<RoutineCard>> {
    valid(&today)?;
    state.mutate_if(|d| super::materialize(d, &today, now_ms()) > 0)?;
    let book = state.routine_book()?;
    state.read(|d| view::list(d, &today).into_iter().map(|r| card(r, &book)).collect())
}

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Change {
    Save { series: Option<String>, draft: Draft, auto: bool },
    Check { id: String, step: Option<String>, done: bool },
    Pause { series: String, paused: bool },
    End { series: String },
}

fn vault(state: &AppState, f: impl FnOnce(&mut crate::model::VaultData) -> Result<()>) -> Result<()> {
    let mut result = Ok(());
    state.mutate_if(|d| {
        result = f(d);
        result.is_ok()
    })?;
    result
}

/// Every action is checked before anything is written, then the vault goes first: if the second write fails, the
/// steps are there without their action and the error says to save again.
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
    let known: HashSet<String> = book.programs().chain(runs.picked.lock_safe().iter().cloned()).collect();
    let mut actions: HashMap<String, Action> = HashMap::new();
    for step in &mut draft.steps {
        let id = step.id.get_or_insert_with(new_id).clone();
        if let Some(action) = step.action.take() {
            actions.insert(id.clone(), resolve(action, book.actions.get(&id), &known)?);
        }
    }
    let before = match &series {
        Some(series) => state.read(|d| edit::step_ids(d, series, today))?,
        None => Vec::new(),
    };
    let mut saved = String::new();
    vault(state, |d| edit::save(d, series.as_deref(), &draft, today, now_ms()).map(|s| saved = s))?;
    before.iter().for_each(|id| _ = book.actions.remove(id));
    let auto = auto && !actions.is_empty() && draft.time.as_ref().is_some_and(|t| !t.is_empty());
    book.actions.extend(actions);
    book.routines.entry(saved).or_default().auto = auto;
    state.save_routine_book(&book)
}

fn end(state: &AppState, runs: &Runs, series: &str, today: &str) -> Result<()> {
    let steps = state.read(|d| edit::step_ids(d, series, today))?;
    vault(state, |d| edit::end(d, series, today, now_ms()))?;
    runs.update(state, |book| {
        steps.iter().for_each(|id| _ = book.actions.remove(id));
        book.routines.remove(series);
    })
}

#[tauri::command(async)]
pub fn routine_change(state: State<'_, AppState>, runs: State<'_, Runs>, today: String, change: Change) -> Result<()> {
    valid(&today)?;
    match change {
        Change::Save { series, draft, auto } => save(&state, &runs, series, draft, auto, &today),
        Change::Check { id, step, done } => vault(&state, |d| edit::check(d, &id, step.as_deref(), done, now_ms())),
        Change::Pause { series, paused } => vault(&state, |d| edit::pause(d, &series, paused, &today, now_ms())),
        Change::End { series } => end(&state, &runs, &series, &today),
    }
}

/// `step` runs only that one. Off the runtime threads: a webhook may take 15 s and `reqwest::blocking` needs one.
#[tauri::command]
pub async fn routine_run(app: AppHandle, today: String, series: String, step: Option<String>) -> Result<LastRun> {
    valid(&today)?;
    crate::blocking::run(move || {
        tauri::Manager::state::<AppState>(&app).touch();
        run_in_app(&app, &series, &today, step.map_or(Pick::Button, Pick::Step))
    })
    .await
}

/// The system's own file dialog; only what comes out of it can be saved as a program step.
#[tauri::command(async)]
pub fn routine_pick_program(app: AppHandle, runs: State<'_, Runs>) -> Result<Option<String>> {
    #[cfg(desktop)]
    {
        use tauri_plugin_dialog::DialogExt;
        let mut dialog = app.dialog().file();
        if cfg!(windows) {
            dialog = dialog.add_filter("Programas", &["exe", "lnk", "bat", "cmd", "com", "msc"]);
        } else if cfg!(target_os = "macos") {
            dialog = dialog.set_directory("/Applications");
        }
        let Some(chosen) = dialog.blocking_pick_file() else { return Ok(None) };
        let path = crate::picked::path(chosen)?.to_string_lossy().into_owned();
        runs.picked.lock_safe().insert(path.clone());
        Ok(Some(path))
    }
    #[cfg(mobile)]
    {
        let _ = (app, runs);
        Ok(None)
    }
}

#[cfg(test)]
#[path = "cmd_tests.rs"]
mod tests;
