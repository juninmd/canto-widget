//! Where the alert pop-up lands: the side of the screen, the monitor the user chose and its corner.
use tauri::{Manager, WebviewWindow};

use super::state::Side;
use super::{alert_size, fit, MARGIN};
use crate::error::{AppError, Result};

const DOCK_AUTOHIDE_GAP: f64 = 80.0;

pub fn anchor_bottom_right(win: &WebviewWindow) -> tauri::Result<()> {
    anchor_bottom_right_sized(win, None)
}

/// `size` is the logical size the window is about to have: a `set_size` just before is applied asynchronously on
/// macOS, so `outer_size` may still report the old (shorter) height and leave the taller pop-up under the Dock.
pub fn anchor_bottom_right_sized(win: &WebviewWindow, size: Option<(f64, f64)>) -> tauri::Result<()> {
    #[cfg(not(target_os = "macos"))]
    {
        let Some(monitor) = alert_monitor(win)? else { return Ok(()) };
        let scale = monitor.scale_factor();
        let size = fit::about_to_be(win, size, scale)?;
        let area = monitor.work_area();
        let (p, s) = (area.position, area.size);
        let rect = (f64::from(p.x), f64::from(p.y), f64::from(s.width), f64::from(s.height));
        let side = prefs(win).0;
        let (x, y) = anchored_physical(rect, scale, (size.width, size.height), side, alert_size::side_gap(win));
        win.set_position(tauri::PhysicalPosition::new(x, y))?;
        Ok(())
    }
    #[cfg(target_os = "macos")]
    {
        if let Some((x, y)) = anchored_position_sized(win, size)? {
            win.set_position(tauri::LogicalPosition::new(x, y))?;
        }
        Ok(())
    }
}

/// Physical top-left corner anchored to a bottom corner of a monitor's work area; one too big for it leaks at the
/// bottom, never at the top, where the title bar and its buttons are.
pub fn anchored_physical(
    area: (f64, f64, f64, f64),
    scale: f64,
    logical_size: (f64, f64),
    side: Side,
    gap: f64,
) -> (i32, i32) {
    let x = x_in(side, area.0, area.2, logical_size.0 * scale, gap * scale);
    let y = area.1 + area.3 - (logical_size.1 + MARGIN) * scale;
    (x.max(area.0).round() as i32, y.max(area.1).round() as i32)
}

/// Bottom gap under the pop-up: the margin, plus Dock room when the work area equals the screen below and beside it.
pub fn bottom_gap(work: (f64, f64, f64, f64), full: (f64, f64, f64, f64), macos: bool) -> f64 {
    let untouched = (work.0 - full.0).abs() < 1.0
        && (work.2 - full.2).abs() < 1.0
        && ((work.1 + work.3) - (full.1 + full.3)).abs() < 1.0;
    if macos && untouched {
        MARGIN + DOCK_AUTOHIDE_GAP
    } else {
        MARGIN
    }
}

/// Where the window sits when anchored to the chosen monitor's corner, in logical pixels.
pub fn anchored_position(win: &WebviewWindow) -> tauri::Result<Option<(f64, f64)>> {
    anchored_position_sized(win, None)
}

pub fn anchored_position_sized(win: &WebviewWindow, size: Option<(f64, f64)>) -> tauri::Result<Option<(f64, f64)>> {
    let Some(monitor) = alert_monitor(win)? else {
        return Ok(None);
    };
    let scale = monitor.scale_factor();
    let size = fit::about_to_be(win, size, scale)?;
    let area = monitor.work_area();
    let origin = area.position.to_logical::<f64>(scale);
    let bounds = area.size.to_logical::<f64>(scale);
    let (fp, fs) = (monitor.position().to_logical::<f64>(scale), monitor.size().to_logical::<f64>(scale));
    let gap = bottom_gap(
        (origin.x, origin.y, bounds.width, bounds.height),
        (fp.x, fp.y, fs.width, fs.height),
        cfg!(target_os = "macos"),
    );

    let x = x_in(prefs(win).0, origin.x, bounds.width, size.width, alert_size::side_gap(win));
    let x = x.max(origin.x);
    let y = (origin.y + bounds.height - size.height - gap).max(origin.y);
    Ok(Some((x, y)))
}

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

/// A hidden window still reports the monitor it last sat on, which may be unplugged or the wrong one; the pop-up
/// goes where the user is looking: the monitor under the pointer, else the widget's, else the primary.
pub(super) fn alert_monitor(win: &WebviewWindow) -> tauri::Result<Option<tauri::Monitor>> {
    // The widget itself comes back where it was.
    if cfg!(not(target_os = "macos")) && win.label() != super::ALERT_WINDOW {
        return Ok(win.current_monitor()?.or(win.primary_monitor()?));
    }
    if let Some(m) = chosen_monitor(win)? {
        return Ok(Some(m));
    }
    if win.is_visible().unwrap_or(false) {
        if let Some(m) = win.current_monitor()? {
            return Ok(Some(m));
        }
    }
    let app = win.app_handle();
    if let Ok(cursor) = app.cursor_position() {
        if let Ok(Some(m)) = app.monitor_from_point(cursor.x, cursor.y) {
            return Ok(Some(m));
        }
    }
    let main = app.get_webview_window("main").and_then(|m| m.current_monitor().ok().flatten());
    Ok(main.or(win.current_monitor()?).or(win.primary_monitor()?))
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
