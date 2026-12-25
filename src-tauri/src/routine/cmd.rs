use std::collections::HashMap;

use chrono::Local;
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, State};

use super::actions::{ActionView, Book};
use super::change::{end, pause, save, vault};
use super::draft::Draft;
use super::edit;
use super::rule::parse_day;
use super::run::{run_in_app, LastRun, Pick, Runs};
use super::view::{self, RoutineView};
use super::watch::is_late;
use crate::error::{AppError, Result};
use crate::model::{now_ms, Subtask};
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
    pub(crate) routine: RoutineView,
    /// By step id; a step without one is checked by hand.
    pub(crate) actions: HashMap<String, ActionView>,
    pub(crate) auto: bool,
    pub(crate) late: bool,
    pub(crate) last_run: Option<LastRun>,
}

impl RoutineCard {
    /// Today's own steps when there is a today, which may have been edited; the routine's otherwise.
    pub fn steps(&self) -> impl Iterator<Item = &Subtask> {
        self.routine.today.as_ref().map_or(&self.routine.steps, |t| &t.subtasks).iter()
    }

    pub fn kind(&self, step: &str) -> &'static str {
        match self.actions.get(step) {
            Some(ActionView::Page { .. }) => "page",
            Some(ActionView::Program { .. }) => "program",
            Some(ActionView::Webhook { .. }) => "webhook",
            None => "manual",
        }
    }
}

pub fn card(routine: RoutineView, book: &Book) -> RoutineCard {
    let settings = book.routines.get(&routine.series).cloned().unwrap_or_default();
    let steps = routine.steps.iter().chain(routine.today.iter().flat_map(|t| &t.subtasks));
    RoutineCard {
        actions: steps.filter_map(|s| Some((s.id.clone(), book.actions.get(&s.id)?.view()))).collect(),
        auto: settings.auto && settings.time == routine.time,
        late: routine.today.as_ref().is_some_and(|t| !t.done && is_late(t, book, Local::now().naive_local())),
        last_run: settings.last_run,
        routine,
    }
}

#[tauri::command(async)]
pub fn routines_list(state: State<'_, AppState>, runs: State<'_, Runs>, today: String) -> Result<Vec<RoutineCard>> {
    valid(&today)?;
    state.touch();
    cards(&state, &runs, &today)
}

/// Does not count as use, so an agent reading it never keeps the vault open.
pub fn cards(state: &AppState, runs: &Runs, today: &str) -> Result<Vec<RoutineCard>> {
    state.in_background(|d| ((), super::materialize(d, today, now_ms()) > 0))?;
    let book = state.routine_book()?;
    let mut cards: Vec<RoutineCard> =
        state.in_background(|d| (view::list(d, today).into_iter().map(|r| card(r, &book)).collect(), false))?;
    // Halfway through its own run it is not late yet.
    cards.iter_mut().for_each(|c| c.late &= !runs.is_active(&c.routine.series));
    Ok(cards)
}

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Change {
    Save { series: Option<String>, draft: Draft, auto: bool },
    Check { id: String, step: Option<String>, done: bool },
    Pause { series: String, paused: bool },
    End { series: String },
}

pub fn already_running() -> AppError {
    AppError::Config(crate::lang::tr("esta rotina já está rodando", "this routine is already running").into())
}

#[tauri::command(async)]
pub fn routine_change(state: State<'_, AppState>, runs: State<'_, Runs>, today: String, change: Change) -> Result<()> {
    valid(&today)?;
    match change {
        Change::Save { series, draft, auto } => save(&state, &runs, series, draft, auto, &today),
        Change::Check { id, step, done } => vault(&state, |d| edit::check(d, &id, step.as_deref(), done, now_ms())),
        Change::Pause { series, paused } => pause(&state, &runs, &series, paused, &today),
        Change::End { series } => end(&state, &runs, &series, &today),
    }
}

/// `step` runs only that one. Off the runtime threads: a webhook may take 15 s and `reqwest::blocking` needs one.
#[tauri::command]
pub async fn routine_run(app: AppHandle, today: String, series: String, step: Option<String>) -> Result<LastRun> {
    valid(&today)?;
    crate::blocking::run(move || {
        tauri::Manager::state::<AppState>(&app).touch();
        run_in_app(&app, &series, &today, step.map_or(Pick::Button, Pick::Step))?.ok_or_else(already_running)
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
