//! Commands of the accounts in the Agentes tab. The LiteLLM key goes in and never comes back.
use tauri::{AppHandle, Manager, State};

use super::live::Live;
use super::view::View;
use super::{connect, limits, note, watch, Account, Accounts, Draft, Tool};
use crate::error::Result;
use crate::model::now_ms;
use crate::vault::AppState;

fn view(app: &AppHandle) -> View {
    let list = app.state::<Accounts>().list();
    let mut view = app.state::<Live>().view(&list, now_ms());
    for (shown, account) in view.accounts.iter_mut().zip(&list) {
        shown.own_status_line = connect::own_status_line(account);
    }
    view
}

fn changed(app: &AppHandle) -> View {
    watch::changed(app);
    crate::resilient::wake_watchers();
    view(app)
}

#[tauri::command(async)]
pub fn agents_list(app: AppHandle, state: State<'_, AppState>, accounts: State<'_, Accounts>) -> Result<View> {
    accounts.ensure_loaded(&state)?;
    Ok(view(&app))
}

/// The tool's file is written before the list: a refusal there leaves no account that never speaks.
#[tauri::command]
pub async fn agents_add(app: AppHandle, tool: Tool, draft: Draft) -> Result<View> {
    crate::blocking::run(move || {
        let (state, accounts) = (app.state::<AppState>(), app.state::<Accounts>());
        accounts.ensure_loaded(&state)?;
        let home = app.path().home_dir().map_err(|e| crate::error::AppError::Io(e.to_string()))?;
        let account = Account::new(tool, &draft, &home)?;
        accounts.room_for(&account)?;
        // Read once before it is saved, so a wrong key is told on the spot.
        let read = if tool == Tool::Litellm { Some(limits::read(&account)?) } else { None };
        connect::apply(&account, &connect::program()?)?;
        if let Err(e) = accounts.add(&state, account.clone()) {
            connect::remove(&account)?;
            return Err(e);
        }
        if let Some(meters) = read {
            app.state::<Live>().measured(&account.id, Ok(meters), now_ms());
        }
        Ok(changed(&app))
    })
    .await
}

#[tauri::command(async)]
pub fn agents_show(
    app: AppHandle,
    state: State<'_, AppState>,
    accounts: State<'_, Accounts>,
    id: String,
    on: bool,
) -> Result<View> {
    accounts.ensure_loaded(&state)?;
    let account = Account { on, ..accounts.get(&id)? };
    connect::apply(&account, &connect::program()?)?;
    accounts.show(&state, &id, on)?;
    if !on {
        app.state::<Live>().hush(&id);
    }
    Ok(changed(&app))
}

#[tauri::command(async)]
pub fn agents_remove(
    app: AppHandle,
    state: State<'_, AppState>,
    accounts: State<'_, Accounts>,
    id: String,
) -> Result<View> {
    accounts.ensure_loaded(&state)?;
    connect::remove(&accounts.get(&id)?)?;
    accounts.remove(&state, &id)?;
    app.state::<Live>().forget(&id);
    note::forget(&note::folder(&state.dir), &id);
    Ok(changed(&app))
}

/// "Ver" on the pill: what it was saying has been read.
#[tauri::command]
pub fn agents_seen(app: AppHandle, live: State<'_, Live>) {
    live.seen();
    watch::changed(&app);
}
