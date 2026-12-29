//! Mini mode: the window shrinks into a dock on the screen's right edge that lists only pending alerts.
use tauri::{Emitter, LogicalSize, Manager, State, WebviewWindow};

use crate::error::{AppError, Result};
use crate::window::fit::{self, restore_limits};
use crate::window::state::{Area, WindowState};

pub const MODE_EVENT: &str = "canto://window-mode";

/// Same as `minWidth`/`minHeight` of the main window in `tauri.conf.json` (a test keeps them equal).
pub const NORMAL_MIN: (f64, f64) = (360.0, 440.0);
/// Collapsed dock: the colored bars plus a hit area; the UI asks for more room on hover.
pub const MINI_DEFAULT: (f64, f64) = (24.0, 64.0);
const MINI_MIN: (f64, f64) = (16.0, 32.0);
const MINI_MAX: (f64, f64) = (360.0, 640.0);

/// The webview picks the size (it knows how many alerts it lists); a bad value must not make a giant or invisible window.
pub fn clamp_mini(size: (f64, f64)) -> (f64, f64) {
    let one = |v: f64, lo: f64, hi: f64, default: f64| if v.is_finite() { v.clamp(lo, hi) } else { default };
    (one(size.0, MINI_MIN.0, MINI_MAX.0, MINI_DEFAULT.0), one(size.1, MINI_MIN.1, MINI_MAX.1, MINI_DEFAULT.1))
}

/// Flush with the right edge of the work area, vertically centered, so growing keeps the dock in place.
pub fn dock_position(area: Area, size: (f64, f64)) -> (f64, f64) {
    let (x, y, w, h) = area;
    (x + w - size.0, y + (h - size.1) / 2.0)
}

#[cfg(target_os = "macos")]
fn work_area(win: &WebviewWindow) -> tauri::Result<Option<Area>> {
    let Some(monitor) = win.current_monitor()?.or(win.primary_monitor()?) else {
        return Ok(None);
    };
    let scale = monitor.scale_factor();
    let area = monitor.work_area();
    let (p, s) = (area.position.to_logical::<f64>(scale), area.size.to_logical::<f64>(scale));
    Ok(Some((p.x, p.y, s.width, s.height)))
}

/// macOS native fullscreen moves the window to its own Space and, for a borderless window, brings the title bar
/// back (and keeps it after leaving). The "simple" fullscreen only resizes the borderless window, so the layout
/// never meets a native bar. Everywhere else the regular fullscreen is fine.
pub const SIMPLE_FULLSCREEN: bool = cfg!(target_os = "macos");

/// Maximized state of the main window; `is_fullscreen()` alone misses the macOS simple fullscreen.
pub fn is_max(win: &WebviewWindow) -> bool {
    win.try_state::<WindowState>().is_some_and(|s| s.is_max()) || win.is_fullscreen().unwrap_or(false)
}

pub fn is_max_window(win: &tauri::Window) -> bool {
    win.try_state::<WindowState>().is_some_and(|s| s.is_max()) || win.is_fullscreen().unwrap_or(false)
}

/// The widget never has a native title bar: asserted again after every mode change because the OS may have given
/// one back (idempotent, a no-op when the window already has none).
pub fn strip_chrome(win: &WebviewWindow) -> tauri::Result<()> {
    win.set_decorations(false)
}

pub fn set_max(win: &WebviewWindow, enabled: bool) -> tauri::Result<()> {
    if enabled && cfg!(target_os = "linux") {
        // GTK keeps a docked sidebar at its fixed size, full screen or not.
        restore_limits(win, NORMAL_MIN)?;
    }
    if SIMPLE_FULLSCREEN {
        // A native fullscreen left over (older build, user shortcut) must end before the simple one starts.
        if win.is_fullscreen()? {
            win.set_fullscreen(false)?;
        }
        win.set_simple_fullscreen(enabled)?;
    } else {
        win.set_fullscreen(enabled)?;
    }
    if let Some(state) = win.try_state::<WindowState>() {
        state.set_max(enabled);
    }
    strip_chrome(win)?;
    if !enabled && win.try_state::<WindowState>().is_some_and(|s| s.cfg().sidebar) {
        crate::window::state::place(win)?;
    }
    crate::resilient::wake_watchers();
    Ok(())
}

/// Idempotent: boot and every resize go through here, so the mini window never keeps the normal limits.
pub fn place_mini(win: &WebviewWindow, size: (f64, f64)) -> tauri::Result<()> {
    let size = clamp_mini(size);
    strip_chrome(win)?;
    #[cfg(not(target_os = "macos"))]
    {
        if let Some(monitor) = win.current_monitor()?.or(win.primary_monitor()?) {
            let scale = monitor.scale_factor();
            let area = monitor.work_area();
            let phys = (
                f64::from(area.position.x),
                f64::from(area.position.y),
                f64::from(area.size.width),
                f64::from(area.size.height),
            );
            // Growing past the screen would put the top of the list out of reach.
            let size = (size.0.min(phys.2 / scale), size.1.min(phys.3 / scale));
            let phys_size = ((size.0 * scale).round(), (size.1 * scale).round());
            let (x, y) = dock_position(phys, phys_size);
            fit::set_fixed(win, tauri::PhysicalSize::new(phys_size.0 as u32, phys_size.1 as u32))?;
            win.set_position(tauri::PhysicalPosition::new(x.round() as i32, y.round() as i32))?;
            return Ok(());
        }
        fit::set_fixed(win, LogicalSize::new(size.0, size.1))
    }
    #[cfg(target_os = "macos")]
    {
        let area = work_area(win)?;
        let size = area.map_or(size, |a| (size.0.min(a.2), size.1.min(a.3)));
        fit::set_fixed(win, LogicalSize::new(size.0, size.1))?;
        if let Some(area) = area {
            let (x, y) = dock_position(area, size);
            win.set_position(tauri::LogicalPosition::new(x, y))?;
        }
        Ok(())
    }
}

/// Mini only counts while the widget is on screen; a hidden one keeps ringing in its pop-up window.
pub fn mini_active(app: &tauri::AppHandle) -> bool {
    let on_screen = app.get_webview_window("main").is_some_and(|w| w.is_visible().unwrap_or(false));
    on_screen && app.try_state::<WindowState>().is_some_and(|s| s.cfg().mini)
}

pub fn set_mini(app: &tauri::AppHandle, enabled: bool) -> tauri::Result<()> {
    let (Some(win), Some(state)) = (app.get_webview_window("main"), app.try_state::<WindowState>()) else {
        return Ok(());
    };
    if state.cfg().mini == enabled {
        return Ok(());
    }
    // Flag first: the resize events below must not overwrite the normal geometry the user saved.
    state.change(|c| c.mini = enabled);
    if enabled {
        if is_max(&win) {
            set_max(&win, false)?;
        }
        place_mini(&win, MINI_DEFAULT)?;
    } else {
        restore_limits(&win, NORMAL_MIN)?;
        crate::window::state::place(&win)?;
    }
    // Leaving fullscreen or resizing may bring a native bar back on macOS.
    strip_chrome(&win)?;
    crate::resilient::wake_watchers();
    app.emit(MODE_EVENT, enabled)
}

/// From the tray: flips the mode and brings the widget up if it was hidden, since a dock nobody sees is useless.
pub fn toggle_mini(app: &tauri::AppHandle) -> tauri::Result<()> {
    let enabled = app.try_state::<WindowState>().is_some_and(|s| s.cfg().mini);
    set_mini(app, !enabled)?;
    if let Some(win) = app.get_webview_window("main") {
        // A window the shell minimized counts as visible and would leave the new dock off screen.
        if crate::window::should_show(win.is_visible()?, win.is_minimized()?) {
            crate::window::show(app)?;
        }
    }
    Ok(())
}

#[tauri::command]
pub fn window_max_set(app: tauri::AppHandle, enabled: bool) -> Result<()> {
    let Some(win) = app.get_webview_window("main") else { return Ok(()) };
    set_max(&win, enabled).map_err(|e| AppError::Io(e.to_string()))
}

#[tauri::command]
pub fn window_max_get(app: tauri::AppHandle) -> bool {
    app.get_webview_window("main").is_some_and(|w| is_max(&w))
}

#[tauri::command]
pub fn window_mini_set(app: tauri::AppHandle, enabled: bool) -> Result<()> {
    set_mini(&app, enabled).map_err(|e| AppError::Io(e.to_string()))
}

#[tauri::command]
pub fn window_mini_resize(
    app: tauri::AppHandle,
    window_state: State<'_, WindowState>,
    width: f64,
    height: f64,
) -> Result<()> {
    if !window_state.cfg().mini {
        return Ok(());
    }
    let Some(win) = app.get_webview_window("main") else { return Ok(()) };
    place_mini(&win, (width, height)).map_err(|e| AppError::Io(e.to_string()))
}

#[cfg(test)]
#[path = "mode_tests.rs"]
mod tests;
