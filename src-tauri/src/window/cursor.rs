//! Where the cursor is inside the windows that list alerts. An inactive window on macOS gets no mouse events, so
//! without this no detail would open on hover there.
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager, WebviewWindow};

pub const CURSOR_EVENT: &str = "canto://cursor";
const TICK: Duration = Duration::from_millis(80);
/// Every sixth reading (about half a second) repeats the answer: a page that was asleep catches up, and its own
/// timers, which macOS suspends in an unfocused window, run on it.
const REPEAT: u32 = 6;

/// Cursor in the page's own pixels, or `None` outside the window. The three inputs are physical.
pub fn within(cursor: (f64, f64), origin: (f64, f64), size: (f64, f64), scale: f64) -> Option<(f64, f64)> {
    if !(scale.is_finite() && scale > 0.0) || !crate::strip::place::inside(cursor, origin, size) {
        return None;
    }
    Some((((cursor.0 - origin.0) / scale).round(), ((cursor.1 - origin.1) / scale).round()))
}

fn read(win: &WebviewWindow) -> Option<(f64, f64)> {
    let cursor = win.app_handle().cursor_position().ok()?;
    let (pos, size, scale) = (win.outer_position().ok()?, win.outer_size().ok()?, win.scale_factor().ok()?);
    let origin = (f64::from(pos.x), f64::from(pos.y));
    within((cursor.x, cursor.y), origin, (f64::from(size.width), f64::from(size.height)), scale)
}

/// The pop-up while it is up, and the pill while it stands in for it.
fn listing(app: &AppHandle) -> Option<WebviewWindow> {
    let label = if crate::strip::shows_alerts(app) { crate::strip::WINDOW } else { super::ALERT_WINDOW };
    app.get_webview_window(label).filter(|w| w.is_visible().unwrap_or(false))
}

pub fn watch(app: AppHandle) {
    if !cfg!(target_os = "macos") {
        return;
    }
    crate::resilient::supervise("alert-cursor", move || {
        let (mut last, mut ticks) = (None, 0u32);
        let mut seen = crate::resilient::wake_revision();
        loop {
            let Some(win) = listing(&app) else {
                last = None;
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            };
            let now = read(&win);
            ticks = ticks.wrapping_add(1);
            if now != last || ticks % REPEAT == 0 {
                last = now;
                let _ = win.emit_to(win.label(), CURSOR_EVENT, now);
            }
            seen = crate::resilient::wait_watchers(seen, Some(TICK));
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_cursor_is_told_in_page_pixels_and_only_inside_the_window() {
        let (origin, size) = ((1000.0, 500.0), (840.0, 92.0));
        assert_eq!(within((1040.0, 546.0), origin, size, 2.0), Some((20.0, 23.0)));
        assert_eq!(within((999.0, 546.0), origin, size, 2.0), None);
        assert_eq!(within((1040.0, 546.0), origin, size, 0.0), None);
    }

    #[test]
    fn the_page_listens_for_the_same_name() {
        let ui = include_str!("../../../src/features/alerts/useCursor.ts");
        assert!(ui.contains(&format!("\"{CURSOR_EVENT}\"")));
    }

    #[test]
    fn a_ringing_alert_wakes_the_watcher() {
        let src = include_str!("mod.rs").replace('\r', "");
        let shown = &src[src.find("fn present_alert(").unwrap()..src.find("#[cfg(test)]").unwrap()];
        assert!(shown.contains("wake_watchers()"), "the watcher sleeps while no alert is on screen");
    }
}
