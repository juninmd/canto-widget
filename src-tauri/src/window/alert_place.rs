//! Where the alert pop-up lands: the side of the screen and the monitor the user chose in Settings.
use tauri::{Manager, WebviewWindow};

use super::state::Side;
use crate::error::{AppError, Result};

/// Chosen side and monitor label; every other window keeps the bottom-right corner of its own monitor.
pub fn prefs(win: &WebviewWindow) -> (Side, Option<String>) {
    #[cfg(desktop)]
    if win.label() == super::ALERT_WINDOW {
        if let Some(state) = win.app_handle().try_state::<super::state::WindowState>() {
            let cfg = state.cfg();
            return (cfg.alert_side, cfg.alert_monitor);
        }
    }
    let _ = win;
    (Side::Right, None)
}

/// The monitor the user chose, or `None` (not asked, or unplugged since) so the caller falls back to its own pick.
pub fn chosen_monitor(win: &WebviewWindow) -> tauri::Result<Option<tauri::Monitor>> {
    let (_, wanted) = prefs(win);
    if wanted.is_none() {
        return Ok(None);
    }
    let list = win.available_monitors()?;
    let labels: Vec<String> = list
        .iter()
        .enumerate()
        .map(|(i, m)| crate::strip::place::monitor_label(i, m.name().map(String::as_str)))
        .collect();
    Ok(crate::strip::place::pick(&labels, wanted.as_deref()).and_then(|i| list.into_iter().nth(i)))
}

/// Left edge of a window `width` wide inside an area starting at `origin` and `span` wide, `margin` from its side.
pub fn x_in(side: Side, origin: f64, span: f64, width: f64, margin: f64) -> f64 {
    match side {
        Side::Left => origin + margin,
        Side::Right => origin + span - width - margin,
    }
}

/// Saves the choice and, when the pop-up is on screen, moves it there at once.
#[cfg(desktop)]
#[tauri::command]
pub fn alert_placement_set(app: tauri::AppHandle, side: Side, monitor: Option<String>) -> Result<()> {
    let Some(state) = app.try_state::<super::state::WindowState>() else { return Ok(()) };
    let monitor = monitor.filter(|m| !m.is_empty());
    state.change(|c| {
        c.alert_side = side;
        c.alert_monitor = monitor;
    });
    if let Some(win) = app.get_webview_window(super::ALERT_WINDOW) {
        if win.is_visible().unwrap_or(false) {
            super::anchor_bottom_right(&win).map_err(|e| AppError::Io(e.to_string()))?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_popup_sits_a_margin_from_the_chosen_side_of_the_work_area() {
        assert_eq!(x_in(Side::Left, 1920.0, 1920.0, 520.0, 16.0), 1936.0);
        assert_eq!(x_in(Side::Right, 1920.0, 1920.0, 520.0, 16.0), 3304.0);
    }
}
