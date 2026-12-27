//! Commands of Ajustes → Outros calendários. The address goes in and never comes back.
use tauri::{AppHandle, Emitter, Manager, State};

use super::feeds::{self, Feeds, View};
use super::follow;
use crate::error::Result;
use crate::vault::AppState;

fn changed(app: &AppHandle, feeds: &Feeds) -> Vec<View> {
    let _ = app.emit(follow::CHANGED_EVENT, ());
    crate::resilient::wake_watchers();
    feeds.views()
}

#[tauri::command(async)]
pub fn calendars_list(state: State<'_, AppState>, feeds: State<'_, Feeds>) -> Result<Vec<View>> {
    feeds.ensure_loaded(&state)?;
    Ok(feeds.views())
}

/// Read once before it is saved, so a wrong address is told on the spot.
#[tauri::command]
pub async fn calendars_add(app: AppHandle, url: String, name: String) -> Result<Vec<View>> {
    crate::blocking::run(move || {
        let (state, feeds) = (app.state::<AppState>(), app.state::<Feeds>());
        feeds.ensure_loaded(&state)?;
        let url = feeds::address(&url)?;
        feeds.room_for(&url)?;
        let read = follow::fetch(&url)?;
        feeds.add(&state, &name, url, read)?;
        Ok(changed(&app, &feeds))
    })
    .await
}

#[tauri::command(async)]
pub fn calendars_show(
    app: AppHandle,
    state: State<'_, AppState>,
    feeds: State<'_, Feeds>,
    id: String,
    on: bool,
) -> Result<Vec<View>> {
    feeds.ensure_loaded(&state)?;
    feeds.show(&state, &id, on)?;
    Ok(changed(&app, &feeds))
}

#[tauri::command(async)]
pub fn calendars_remove(
    app: AppHandle,
    state: State<'_, AppState>,
    feeds: State<'_, Feeds>,
    id: String,
) -> Result<Vec<View>> {
    feeds.ensure_loaded(&state)?;
    feeds.remove(&state, &id)?;
    Ok(changed(&app, &feeds))
}
