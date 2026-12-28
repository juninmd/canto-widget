//! Moving a widget by hand: it follows the cursor to any monitor, sticks to edges and neighbours, and the drop saves it.
use tauri::{AppHandle, Emitter, Manager, WebviewWindow};

use crate::error::{AppError, Result};
use crate::strip::place::{monitor_label, unit_area};
use crate::widgets::{place, windows, WidgetsState, CONFIG_EVENT};
use crate::window::state::Area;

struct Screen {
    label: String,
    area: Area,
    scale: f64,
}

fn io(e: tauri::Error) -> AppError {
    AppError::Io(e.to_string())
}

fn screens(win: &WebviewWindow) -> Result<Vec<Screen>> {
    let list = win.available_monitors().map_err(io)?;
    Ok(list
        .iter()
        .enumerate()
        .map(|(i, m)| {
            let (area, scale) = unit_area(m);
            Screen { label: monitor_label(i, m.name().map(String::as_str)), area, scale }
        })
        .collect())
}

/// Leaves the widget with its corner at `corner` on the monitor under `point`.
fn land(app: &AppHandle, win: &WebviewWindow, point: (f64, f64), free: bool, commit: bool, to: To) -> Result<()> {
    let Some(id) = windows::id_of(win.label()) else { return Ok(()) };
    let state = app.state::<WidgetsState>();
    let screens = screens(win)?;
    let areas: Vec<Area> = screens.iter().map(|s| s.area).collect();
    let Some(screen) = place::area_at(&areas, point).map(|i| &screens[i]) else { return Ok(()) };
    let (scale, size) = (screen.scale, place::clamp(state.size(id)));
    let scaled = (size.0 * scale, size.1 * scale);
    let gap = place::GAP * scale;
    let mut corner = match to {
        To::Held(grab) => (point.0 - grab.0 * scale, point.1 - grab.1 * scale),
        To::Step(by) => (point.0 + by.0 * scale, point.1 + by.1 * scale),
    };
    if !free {
        let others: Vec<Area> =
            windows::open(app).iter().filter(|(k, _)| k.as_str() != id).filter_map(|(_, w)| windows::rect(w)).collect();
        corner = place::snap(screen.area, scaled, corner, &others, gap, place::MAGNET * scale);
    }
    let at = place::share(screen.area, scaled, corner, gap);
    let changed = state.change(id, commit, |w| {
        w.monitor = Some(screen.label.clone());
        (w.x, w.y) = at;
    })?;
    if let Some(w) = changed {
        windows::position(win, &w, size).map_err(io)?;
    }
    if commit {
        let _ = app.emit(CONFIG_EVENT, state.cfg());
    }
    Ok(())
}

enum To {
    /// Where the widget is held, in logical px from its corner.
    Held((f64, f64)),
    /// How far an arrow key moves it, in logical px.
    Step((f64, f64)),
}

pub fn follow(app: &AppHandle, win: &WebviewWindow, grab: (f64, f64), free: bool, commit: bool) -> Result<()> {
    let state = app.state::<WidgetsState>();
    state.set_dragging(!commit);
    let c = app.cursor_position().map_err(io)?;
    // The areas are logical on macOS and physical elsewhere; the cursor is always physical.
    let f = if cfg!(target_os = "macos") { win.scale_factor().map_err(io)? } else { 1.0 };
    land(app, win, (c.x / f, c.y / f), free, commit, To::Held(grab))
}

pub fn step(app: &AppHandle, win: &WebviewWindow, by: (f64, f64)) -> Result<()> {
    let Some((x, y, _, _)) = windows::rect(win) else { return Ok(()) };
    land(app, win, (x, y), true, true, To::Step(by))
}
