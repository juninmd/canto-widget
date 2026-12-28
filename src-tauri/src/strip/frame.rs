//! Size, place and layer of a frameless window left on the desktop: the mini-dashboard and the widgets.
use tauri::{AppHandle, LogicalSize, WebviewWindow};

/// `size` in logical px, `at` in the unit of `unit_area`.
pub fn put(win: &WebviewWindow, size: (f64, f64), scale: f64, at: (f64, f64)) -> tauri::Result<()> {
    if cfg!(target_os = "macos") {
        win.set_size(LogicalSize::new(size.0, size.1))?;
        return win.set_position(tauri::LogicalPosition::new(at.0, at.1));
    }
    #[cfg(target_os = "linux")]
    fit_gtk(win, size)?;
    win.set_size(tauri::PhysicalSize::new((size.0 * scale).round() as u32, (size.1 * scale).round() as u32))?;
    win.set_position(tauri::PhysicalPosition::new(at.0.round() as i32, at.1.round() as i32))
}

/// GTK gives a window that can't be resized the size its content asks for, 200 px tall when it asks for nothing, and the
/// empty part still takes the clicks. So the window asks for the size its page measured.
#[cfg(target_os = "linux")]
fn fit_gtk(win: &WebviewWindow, size: (f64, f64)) -> tauri::Result<()> {
    use gtk::prelude::WidgetExt;
    let target = win.clone();
    win.run_on_main_thread(move || {
        if let Ok(window) = target.gtk_window() {
            window.set_size_request(size.0.round() as i32, size.1.round() as i32);
        }
    })
}

/// Above every window or behind them all. The end it leaves goes first: told to be both, a window ends up anywhere.
pub fn layer(win: &WebviewWindow, front: bool) -> tauri::Result<()> {
    if front {
        win.set_always_on_bottom(false)?;
        win.set_always_on_top(true)
    } else {
        win.set_always_on_top(false)?;
        // Off and on again, so a window that a click brought up goes back down.
        win.set_always_on_bottom(false)?;
        win.set_always_on_bottom(true)
    }
}

/// Where the window is, in the unit of `unit_area`.
pub fn rect(win: &WebviewWindow) -> Option<crate::window::state::Area> {
    let (p, s) = (win.outer_position().ok()?, win.outer_size().ok()?);
    let f = if cfg!(target_os = "macos") { win.scale_factor().ok()? } else { 1.0 };
    Some((f64::from(p.x) / f, f64::from(p.y) / f, f64::from(s.width) / f, f64::from(s.height) / f))
}

/// The cursor, in the unit of `unit_area`. macOS answers in pixels of the primary monitor, wherever the cursor is.
pub fn cursor(app: &AppHandle) -> Option<(f64, f64)> {
    let at = app.cursor_position().ok()?;
    let f = if cfg!(target_os = "macos") { app.primary_monitor().ok()??.scale_factor() } else { 1.0 };
    Some((at.x / f, at.y / f))
}
