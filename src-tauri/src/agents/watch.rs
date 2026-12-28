//! Two threads: one picks up what the tools left, the other asks how much of each plan is used. Apart because asking can
//! take many seconds, and "is waiting for you" can't.
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager};

use super::live::Live;
use super::{connect, limits, note, Accounts};
use crate::model::now_ms;
use crate::resilient::{supervise, wait_watchers, wake_revision, wake_watchers};
use crate::vault::AppState;

/// Told to every window when something here changed.
pub const CHANGED_EVENT: &str = "canto://agents";
const TICK: Duration = Duration::from_secs(2);
const LIMITS_TICK: Duration = Duration::from_secs(30);

pub fn changed(app: &AppHandle) {
    let _ = app.emit(CHANGED_EVENT, ());
    #[cfg(desktop)]
    let _ = app.emit_to(crate::strip::WINDOW, crate::strip::NEWS_EVENT, ());
    #[cfg(desktop)]
    crate::widgets::news(app);
}

pub fn watch(app: AppHandle) {
    let handle = app.clone();
    supervise("agent-notes", move || {
        let mut seen = wake_revision();
        loop {
            let busy = notes(&handle);
            seen = wait_watchers(seen, busy.then_some(TICK));
        }
    });
    supervise("agent-limits", move || {
        let mut seen = wake_revision();
        loop {
            let busy = measure(&app);
            seen = wait_watchers(seen, busy.then_some(LIMITS_TICK));
        }
    });
}

/// Whether there is an account to listen to.
fn notes(app: &AppHandle) -> bool {
    let (state, accounts, live) = (app.state::<AppState>(), app.state::<Accounts>(), app.state::<Live>());
    if !state.is_unlocked() {
        accounts.reset();
        live.reset();
        return false;
    }
    let Ok(first) = accounts.ensure_loaded(&state) else { return false };
    let list = accounts.list();
    if first && !list.is_empty() {
        follow_program(&list);
        // The other thread found an empty list if it looked first.
        wake_watchers();
    }
    let before = live.view(&list, now_ms());
    for n in note::take(&note::folder(&state.dir)) {
        // An account that left the list, or a hook of another Canto.
        if list.iter().any(|a| a.id == n.account) {
            live.hear(n, now_ms());
        }
    }
    if live.view(&list, now_ms()) != before {
        changed(app);
    }
    !list.is_empty()
}

fn follow_program(list: &[super::Account]) {
    let Ok(program) = connect::program() else { return };
    for account in list {
        if let Err(e) = connect::repair(account, &program) {
            eprintln!("agentes: {} nao foi atualizado: {e}", account.tool.name());
        }
    }
}

fn measure(app: &AppHandle) -> bool {
    let (state, accounts, live) = (app.state::<AppState>(), app.state::<Accounts>(), app.state::<Live>());
    if !state.is_unlocked() {
        return false;
    }
    let list: Vec<_> = accounts.list().into_iter().filter(|a| limits::every(a.tool).is_some()).collect();
    for account in &list {
        let id = &account.id;
        if !limits::due(account.tool, live.tried_at(id), live.done_at(id), now_ms()) {
            continue;
        }
        let read = limits::read(account);
        // Locked or removed while the tool was answering: there is nobody to show it to.
        if state.is_unlocked() && accounts.get(id).is_ok() {
            live.measured(id, read, now_ms());
            changed(app);
        }
    }
    !list.is_empty()
}
