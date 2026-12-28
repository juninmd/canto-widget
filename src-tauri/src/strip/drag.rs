//! Moving the pill by hand: anywhere on its monitor, and back onto an edge when it is let go near one.
use tauri::Manager;

use crate::error::{AppError, Result};
use crate::strip::place::{area_of, place, pos_of};
use crate::strip::{Edge, StripState, WINDOW};
use crate::window::state::Area;

/// How near an edge, in logical px, puts the pill back on it.
const MAGNET: f64 = 12.0;

/// Where the window starts so the pill's outer side stays at `pos`; the details grow away from it and stay on screen.
pub fn free_top(area: Area, height: f64, edge: Edge, pos: f64) -> f64 {
    let at = area.1 + pos.clamp(0.0, 1.0) * area.3;
    let top = if edge == Edge::Top { at } else { at - height };
    top.clamp(area.1, (area.1 + area.3 - height).max(area.1))
}

/// The outer side of a pill dropped with its top at `top`, as `pos_y` keeps it.
pub fn pos_y(area: Area, top: f64, height: f64, edge: Edge) -> Option<f64> {
    let side = if edge == Edge::Top { top } else { top + height };
    (area.3 > 0.0).then(|| ((side - area.1) / area.3).clamp(0.0, 1.0))
}

/// The drop: near an edge it is on it, elsewhere the details open towards the side with more room.
pub fn settle(area: Area, top: f64, height: f64, reach: f64) -> (Edge, Option<f64>) {
    let (above, below) = (top - area.1, area.1 + area.3 - top - height);
    let edge = if above <= below { Edge::Top } else { Edge::Bottom };
    (edge, if above.min(below) <= reach { None } else { pos_y(area, top, height, edge) })
}

/// Where the pill is held, in logical px: from its center, from its top, and how tall it is.
#[derive(Debug, Clone, Copy)]
pub struct Grab {
    pub x: f64,
    pub y: f64,
    pub height: f64,
}

/// Follows the cursor while the pill is dragged. The new position is kept in memory and only written to disk when
/// `commit` is set (the drop).
pub fn follow(app: &tauri::AppHandle, grab: Grab, commit: bool) -> Result<()> {
    let (Some(win), Some(state)) = (app.get_webview_window(WINDOW), app.try_state::<StripState>()) else {
        return Ok(());
    };
    let io = |e: tauri::Error| AppError::Io(e.to_string());
    let Some((area, scale)) = area_of(&win).map_err(io)? else { return Ok(()) };
    let cursor = app.cursor_position().map_err(io)?;
    // The area is logical on macOS and physical elsewhere; the cursor is always physical.
    let monitor_scale = win.scale_factor().map_err(io)?;
    let unit = if cfg!(target_os = "macos") { monitor_scale } else { 1.0 };
    let (center, top) = (cursor.x / unit - grab.x * scale, cursor.y / unit - grab.y * scale);
    let height = grab.height * scale;
    let mut cfg = state.cfg();
    cfg.pos = Some(pos_of(area, center));
    if commit {
        (cfg.edge, cfg.pos_y) = settle(area, top, height, (MAGNET + f64::from(cfg.gap)) * scale);
    } else {
        cfg.pos_y = pos_y(area, top, height, cfg.edge);
    }
    let cfg = state.set_live(cfg, commit)?;
    let size = win.inner_size().map_err(io)?;
    place(&win, (f64::from(size.width) / monitor_scale, f64::from(size.height) / monitor_scale), &cfg).map_err(io)
}

#[cfg(test)]
#[path = "drag_tests.rs"]
mod tests;
