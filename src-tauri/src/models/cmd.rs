//! "Modelos IA" tab commands: the Artificial Analysis ranking from its public page, no account or key. Every
//! fetch goes through `state::refresh` and its 3 h floor.
use crate::resilient::LockExt;
use std::sync::Mutex;

use tauri::{AppHandle, Manager};

use crate::blocking::run;
use crate::error::Result;
use crate::model::now_ms;
use crate::models;
use crate::models::state::{self, ModelsConfig, ModelsView, Outcome};
use crate::vault::AppState;

/// Serializes load-fetch-save: the tab and the watcher must not both spend a call, or undo a removed key.
#[derive(Default)]
pub struct ModelsLock(pub Mutex<()>);

/// Refreshes `cfg` (within the floor), saves when the API answered and rings alerts for top-10 changes.
pub(crate) fn refresh_and_save(app: &AppHandle, mut cfg: ModelsConfig, force: bool) -> Result<(ModelsConfig, Outcome)> {
    let tried = cfg.tried_at;
    let out = state::refresh(&mut cfg, now_ms(), force, models::feed::fetch);
    if cfg.tried_at != tried {
        // Same 3 h floor as the page: a logo that failed is retried with the next reading, not on every open.
        models::logos::fill(&cfg.models, &mut cfg.logos, models::logos::download);
        app.state::<AppState>().save_models(&cfg)?;
    }
    if cfg.alerts {
        crate::models::alert::notify(app, &out.changes);
    }
    Ok((cfg, out))
}

#[tauri::command]
pub async fn models_get(app: AppHandle, force: bool) -> Result<ModelsView> {
    run(move || {
        let lock = app.state::<ModelsLock>();
        let _guard = lock.0.lock_safe();
        let state = app.state::<AppState>();
        state.touch();
        let cfg = state.models_config()?.unwrap_or_default();
        let (cfg, out) = refresh_and_save(&app, cfg, force)?;
        Ok(state::view(&cfg, now_ms(), out))
    })
    .await
}

#[tauri::command(async)]
pub fn models_alerts_set(app: AppHandle, enabled: bool) -> Result<bool> {
    let lock = app.state::<ModelsLock>();
    let _guard = lock.0.lock_safe();
    let state = app.state::<AppState>();
    state.touch();
    let mut cfg = state.models_config()?.unwrap_or_default();
    cfg.alerts = enabled;
    state.save_models(&cfg)?;
    Ok(enabled)
}
