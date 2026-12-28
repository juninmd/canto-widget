use tauri::{AppHandle, Emitter, Manager, State, WebviewWindow};

use crate::error::{AppError, Result};
use crate::strip::drag::Grab;
use crate::strip::snapshot::{self, Snapshot};
use crate::strip::{place, takes_alerts, StripConfig, StripState, WINDOW};

#[tauri::command]
pub fn strip_config_get(state: State<'_, StripState>) -> StripConfig {
    state.cfg()
}

#[tauri::command(async)]
pub async fn strip_config_set(app: AppHandle, config: StripConfig) -> Result<StripConfig> {
    crate::blocking::run(move || {
        let state = app.state::<StripState>();
        let before = state.cfg();
        let saved = state.set(config)?;
        place::sync(&app);
        let _ = app.emit(crate::strip::CONFIG_EVENT, &saved);
        // An edge change on a window already up must move it now, not at the next show.
        if let Some(win) = app.get_webview_window(WINDOW).filter(|w| w.is_visible().unwrap_or(false)) {
            let size = win.inner_size().ok().zip(win.scale_factor().ok());
            let size = size.map_or(place::DEFAULT, |(s, f)| (f64::from(s.width) / f, f64::from(s.height) / f));
            place::place(&win, size, &saved).map_err(|e| AppError::Io(e.to_string()))?;
        }
        if takes_alerts(&before) != takes_alerts(&saved) {
            crate::window::move_pending(&app);
        }
        Ok(saved)
    })
    .await
}

#[tauri::command(async)]
pub fn strip_snapshot(app: AppHandle, state: State<'_, StripState>) -> Snapshot {
    snapshot::build(&app, &state.cfg())
}

/// The pill's measured size: the window takes it, so no empty, click-eating space stays on the screen edge.
#[tauri::command]
pub fn strip_resize(app: AppHandle, state: State<'_, StripState>, width: f64, height: f64) -> Result<()> {
    let Some(win) = app.get_webview_window(WINDOW) else { return Ok(()) };
    place::place(&win, (width, height), &state.cfg()).map_err(|e| AppError::Io(e.to_string()))
}

/// Same action as the tray's "entrar" item and its shortcut.
#[tauri::command]
pub fn strip_join(app: AppHandle) {
    crate::tray_live::join_next_meeting(&app);
}

/// Names for the Ajustes picker; the pill moves to the chosen one at the next placement.
#[tauri::command]
pub fn strip_monitors(app: AppHandle) -> Vec<String> {
    place::monitor_names(&app)
}

/// The pill and the alert pop-up never take focus on their own; a click that pins one asks for it, so the arrow keys
/// and `Esc` have somewhere to land. Only the window that asks is touched.
#[tauri::command]
pub fn strip_focus(window: WebviewWindow, on: bool) {
    if ![WINDOW, crate::window::ALERT_WINDOW].contains(&window.label()) {
        return;
    }
    let _ = window.set_focusable(on);
    if on {
        let _ = window.set_focus();
    } else if window.label() == WINDOW
        && !window.state::<StripState>().cfg().top
        && !crate::widgets::peeking(window.app_handle())
    {
        // The click that pinned it raised it over the windows it belongs behind.
        let _ = crate::strip::frame::layer(&window, false);
    }
}

/// The pill is being dragged: it follows the cursor, and the drop (`commit`) saves the place. `x` is where it is held
/// from its center, `y` from its top.
#[tauri::command(async)]
pub async fn strip_drag(app: AppHandle, x: f64, y: f64, height: f64, commit: bool) -> Result<()> {
    let safe = |v: f64| if v.is_finite() { v.clamp(-2000.0, 2000.0) } else { 0.0 };
    let grab = Grab { x: safe(x), y: safe(y), height: safe(height).max(0.0) };
    crate::blocking::run(move || {
        crate::strip::drag::follow(&app, grab, commit)?;
        if commit {
            if let Some(state) = app.try_state::<StripState>() {
                let _ = app.emit(crate::strip::CONFIG_EVENT, state.cfg());
            }
        }
        Ok(())
    })
    .await
}
