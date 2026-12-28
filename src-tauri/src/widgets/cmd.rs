use serde::Serialize;
use tauri::{AppHandle, Emitter, State, WebviewWindow};

use crate::error::{AppError, Result};
use crate::widgets::feed::{self, Feed};
use crate::widgets::{drag, windows, Widget, WidgetsConfig, WidgetsState, CONFIG_EVENT};

#[derive(Serialize)]
pub struct WidgetsView {
    config: WidgetsConfig,
    /// False on Wayland, where no app can place a window.
    supported: bool,
    peek: bool,
    /// Where a widget without a monitor of its own goes.
    home: Option<String>,
}

#[tauri::command]
pub fn widgets_get(app: AppHandle, state: State<'_, WidgetsState>) -> WidgetsView {
    let home = crate::strip::place::home_monitor(&app);
    WidgetsView { config: state.cfg(), supported: windows::supported(), peek: state.peek(), home }
}

#[tauri::command(async)]
pub fn widgets_set(app: AppHandle, config: WidgetsConfig) -> Result<WidgetsConfig> {
    crate::widgets::apply(&app, config)
}

/// One widget changed from its own window or from Ajustes; the others stay as they are on disk.
#[tauri::command(async)]
pub fn widget_set(app: AppHandle, state: State<'_, WidgetsState>, widget: Widget) -> Result<WidgetsConfig> {
    let id = widget.id.clone();
    state.change(&id, true, |w| *w = widget)?;
    crate::resilient::wake_watchers();
    let saved = state.cfg();
    let _ = app.emit(CONFIG_EVENT, &saved);
    Ok(saved)
}

#[tauri::command(async)]
pub fn widgets_feed(app: AppHandle) -> Feed {
    feed::read(&app)
}

/// Every widget in front of the windows, or back to its own layer; answers what it is now.
#[tauri::command]
pub fn widgets_peek(app: AppHandle) -> bool {
    crate::widgets::toggle_peek(&app)
}

/// The page's measured size: the window takes it, so no empty, click-eating space stays around the widget.
#[tauri::command(async)]
pub fn widget_resize(window: WebviewWindow, state: State<'_, WidgetsState>, width: f64, height: f64) -> Result<()> {
    let Some(id) = windows::id_of(window.label()) else { return Ok(()) };
    state.set_size(id, (width, height));
    let Some(w) = state.cfg().find_mut(id).map(|w| w.clone()) else { return Ok(()) };
    windows::position(&window, &w, (width, height)).map_err(|e| AppError::Io(e.to_string()))
}

fn near(v: f64) -> f64 {
    if v.is_finite() {
        v.clamp(-2000.0, 2000.0)
    } else {
        0.0
    }
}

/// `x` and `y` are where the widget is held, in logical px from its corner; `free` lets go of the magnet.
#[tauri::command(async)]
pub fn widget_drag(app: AppHandle, window: WebviewWindow, x: f64, y: f64, free: bool, commit: bool) -> Result<()> {
    drag::follow(&app, &window, (near(x), near(y)), free, commit)
}

#[tauri::command(async)]
pub fn widget_nudge(app: AppHandle, window: WebviewWindow, x: f64, y: f64) -> Result<()> {
    drag::step(&app, &window, (near(x), near(y)))
}

/// The window never takes focus on its own; a click that needs the keyboard (typing, arrow keys) asks for it.
#[tauri::command]
pub fn widget_focus(window: WebviewWindow, state: State<'_, WidgetsState>, on: bool) {
    let Some(id) = windows::id_of(window.label()) else { return };
    let _ = window.set_focusable(on);
    if on {
        let _ = window.set_focus();
    } else {
        // Focus may have raised one that belongs behind the windows.
        state.relayer(id);
        crate::resilient::wake_watchers();
    }
}
