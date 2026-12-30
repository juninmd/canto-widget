//! Where the pill sits and when it shows: centered on the work area's top or bottom edge, hidden while a full-screen
//! app (a game, a video) is in front or the option is off.
use tauri::{Emitter, LogicalSize, Manager, WebviewWindow};

use crate::strip::frame::{self, layer, put};
use crate::strip::{Align, Edge, StripConfig, StripState, WINDOW};
use crate::window::state::Area;

/// Pill only; the UI asks for more room while the details are open.
pub const DEFAULT: (f64, f64) = (240.0, 32.0);
const MIN: (f64, f64) = (48.0, 20.0);
/// Room for an enlarged pull request at the largest zoom; `held` keeps it inside the screen.
const MAX: (f64, f64) = (2160.0, 1700.0);

/// The webview picks the size (it measures its content); a bad value must not make a giant or invisible window.
pub fn clamp(size: (f64, f64)) -> (f64, f64) {
    let one = |v: f64, lo: f64, hi: f64, default: f64| if v.is_finite() { v.clamp(lo, hi) } else { default };
    (one(size.0, MIN.0, MAX.0, DEFAULT.0), one(size.1, MIN.1, MAX.1, DEFAULT.1))
}

/// Never bigger than the screen it is on: the page scrolls what is left over, and no part lands out of reach.
pub fn held(size: (f64, f64), area: Area, scale: f64) -> (f64, f64) {
    let one = |v: f64, room: f64| if room > 0.0 && scale > 0.0 { v.min(room / scale) } else { v };
    (one(size.0, area.2), one(size.1, area.3))
}

/// Centered on the edge, flush with it, so growing for the details keeps the pill where it was.
pub fn origin(area: Area, size: (f64, f64), edge: Edge) -> (f64, f64) {
    origin_at(area, size, edge, Align::Center, 0.0)
}

/// Same, with the side along the edge and a gap (in the area's own unit) from the edge and the corner.
pub fn origin_at(area: Area, size: (f64, f64), edge: Edge, align: Align, gap: f64) -> (f64, f64) {
    let (x, y, w, h) = area;
    let top = match edge {
        Edge::Top => y + gap,
        Edge::Bottom => y + h - size.1 - gap,
    };
    let left = match align {
        Align::Start => x + gap,
        Align::Center => x + (w - size.0) / 2.0,
        Align::End => x + w - size.0 - gap,
    };
    (left, top)
}

/// Same, but with the pill's center where the user dragged it (a fraction of the area's width). The window never
/// leaves the area, nor the gap from its sides, so a drag cannot lose the pill off-screen or on an unplugged monitor.
pub fn origin_dragged(area: Area, size: (f64, f64), edge: Edge, pos: f64, gap: f64) -> (f64, f64) {
    let (x, w) = (area.0, area.2);
    let (_, top) = origin_at(area, size, edge, Align::Center, gap);
    let (lo, hi) = (x + gap, (x + w - size.0 - gap).max(x + gap));
    let left = (x + pos.clamp(0.0, 1.0) * w - size.0 / 2.0).clamp(lo, hi);
    (left, top)
}

/// The fraction of the area's width under a window center at `center` (same unit as the area).
pub fn pos_of(area: Area, center: f64) -> f64 {
    if area.2 <= 0.0 {
        return 0.5;
    }
    ((center - area.0) / area.2).clamp(0.0, 1.0)
}

/// Off wins over everything; a full-screen app keeps the screen to itself.
pub fn wanted(enabled: bool, fullscreen_app: bool) -> bool {
    enabled && !fullscreen_app
}

/// The work area and the factor from logical px to its unit: logical points on macOS (factor 1), physical px elsewhere.
pub fn unit_area(monitor: &tauri::Monitor) -> (Area, f64) {
    let (scale, a) = (monitor.scale_factor(), monitor.work_area());
    if cfg!(target_os = "macos") {
        let (p, s) = (a.position.to_logical::<f64>(scale), a.size.to_logical::<f64>(scale));
        return ((p.x, p.y, s.width, s.height), 1.0);
    }
    let (p, s) = (a.position, a.size);
    ((f64::from(p.x), f64::from(p.y), f64::from(s.width), f64::from(s.height)), scale)
}

pub(super) fn area_of(win: &WebviewWindow) -> tauri::Result<Option<(Area, f64)>> {
    let wanted = win.app_handle().try_state::<StripState>().and_then(|s| s.cfg().monitor);
    Ok(target_monitor(win, wanted.as_deref())?.map(|m| unit_area(&m)))
}

/// Monitors are told apart by name; an unnamed one gets its position in the list.
pub fn monitor_label(index: usize, name: Option<&str>) -> String {
    name.filter(|n| !n.is_empty()).map_or_else(|| format!("Monitor {}", index + 1), str::to_string)
}

/// Index of the wanted monitor, or `None` (not asked, or unplugged since) so the caller falls back.
pub fn pick(labels: &[String], wanted: Option<&str>) -> Option<usize> {
    let wanted = wanted.filter(|w| !w.is_empty())?;
    labels.iter().position(|l| l == wanted)
}

pub fn monitor_names(app: &tauri::AppHandle) -> Vec<String> {
    let list = app.available_monitors().unwrap_or_default();
    list.iter().enumerate().map(|(i, m)| monitor_label(i, m.name().map(String::as_str))).collect()
}

/// Name of the monitor the main window is on.
pub fn home_monitor(app: &tauri::AppHandle) -> Option<String> {
    let at = *app.get_webview_window("main")?.current_monitor().ok()??.position();
    let index = app.available_monitors().ok()?.iter().position(|m| *m.position() == at)?;
    monitor_names(app).into_iter().nth(index)
}

/// The chosen monitor, else the one the main window lives on, else the primary one.
pub fn target_monitor(win: &WebviewWindow, wanted: Option<&str>) -> tauri::Result<Option<tauri::Monitor>> {
    let list = win.available_monitors()?;
    let labels: Vec<String> =
        list.iter().enumerate().map(|(i, m)| monitor_label(i, m.name().map(String::as_str))).collect();
    if let Some(m) = pick(&labels, wanted).and_then(|i| list.into_iter().nth(i)) {
        return Ok(Some(m));
    }
    let from_main = win.app_handle().get_webview_window("main").and_then(|m| m.current_monitor().ok().flatten());
    Ok(from_main.or(win.primary_monitor()?))
}

pub fn place(win: &WebviewWindow, size: (f64, f64), cfg: &StripConfig) -> tauri::Result<()> {
    let size = clamp(size);
    let Some((area, scale)) = area_of(win)? else {
        return win.set_size(LogicalSize::new(size.0, size.1));
    };
    let size = held(size, area, scale);
    let scaled = ((size.0 * scale).round(), (size.1 * scale).round());
    let gap = (f64::from(cfg.gap) * scale).round();
    let (x, y) = match cfg.pos {
        Some(pos) => origin_dragged(area, scaled, cfg.edge, pos, gap),
        None => origin_at(area, scaled, cfg.edge, cfg.align, gap),
    };
    let y = cfg.pos_y.map_or(y, |pos| crate::strip::drag::free_top(area, scaled.1, cfg.edge, pos));
    put(win, size, scale, (x, y))
}

/// Whether the cursor is over the visible pill window; the webview cannot tell while another app is active.
pub fn cursor_inside(app: &tauri::AppHandle) -> bool {
    let Some(win) = app.get_webview_window(WINDOW).filter(|w| w.is_visible().unwrap_or(false)) else { return false };
    let (Some(cursor), Some((x, y, width, height))) = (frame::cursor(app), frame::rect(&win)) else { return false };
    inside(cursor, (x, y), (width, height))
}

pub fn inside(cursor: (f64, f64), origin: (f64, f64), size: (f64, f64)) -> bool {
    cursor.0 >= origin.0 && cursor.0 < origin.0 + size.0 && cursor.1 >= origin.1 && cursor.1 < origin.1 + size.1
}

pub fn emit_hover(app: &tauri::AppHandle, on: bool) {
    if let Some(win) = app.get_webview_window(WINDOW) {
        let _ = win.emit_to(win.label(), crate::strip::HOVER_EVENT, on);
    }
}

/// The window exists from the first time it is wanted. Only the watcher asks, so two callers never make it twice.
pub fn ensure(app: &tauri::AppHandle) {
    if app.get_webview_window(WINDOW).is_none() && app.try_state::<StripState>().is_some_and(|s| s.cfg().enabled) {
        if let Err(e) = crate::startup::create(app, WINDOW) {
            eprintln!("mini-dashboard: {e}");
        }
    }
}

/// Idempotent: the config command and the watcher both call it, so the window follows the option and the screen.
pub fn sync(app: &tauri::AppHandle) {
    let (Some(win), Some(state)) = (app.get_webview_window(WINDOW), app.try_state::<StripState>()) else { return };
    let cfg = state.cfg();
    let show = wanted(cfg.enabled, cfg.hide_fullscreen && crate::fullscreen_guard::holding(app));
    let visible = win.is_visible().unwrap_or(false);
    let front = cfg.top || crate::widgets::peeking(app);
    if win.is_always_on_top().is_ok_and(|on| on != front) {
        let _ = layer(&win, front);
    }
    if show && !visible {
        let _ = place(&win, DEFAULT, &cfg);
        if win.show().is_ok() {
            let _ = win.emit_to(win.label(), crate::window::SHOWN_EVENT, true);
        }
        crate::resilient::wake_watchers();
    } else if !show && visible {
        let _ = win.hide();
        // WebView2 keeps animating a hidden page; the UI listens for this to stop polling.
        let _ = win.emit_to(win.label(), crate::window::SHOWN_EVENT, false);
        crate::resilient::wake_watchers();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_window_taller_than_the_screen_stops_at_its_edges() {
        let (old, wide) = ((0.0, 0.0, 800.0, 560.0), (0.0, 0.0, 3440.0, 1400.0));
        assert_eq!(held((825.0, 857.0), old, 1.0), (800.0, 560.0));
        assert_eq!(held((825.0, 857.0), wide, 1.0), (825.0, 857.0));
        assert_eq!(held((825.0, 857.0), wide, 2.0), (825.0, 700.0), "the size is logical, the area is not");
    }
}
