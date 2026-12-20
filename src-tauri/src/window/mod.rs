pub mod alert_place;
#[cfg(desktop)]
pub mod mode;
#[cfg(desktop)]
pub mod sidebar;
#[cfg(desktop)]
pub mod state;

use crate::resilient::LockExt;
use tauri::{Emitter, LogicalSize, Manager, WebviewWindow};

use crate::calendar::AgendaItem;
use state::Side;

#[path = "alert_queue.rs"]
mod alert_queue;

const MARGIN: f64 = 16.0;

pub fn anchor_bottom_right(win: &WebviewWindow) -> tauri::Result<()> {
    anchor_bottom_right_sized(win, None)
}

/// `size` is the logical size the window is about to have: a `set_size` just before is applied asynchronously on
/// macOS, so `outer_size` may still report the old (shorter) height and leave the taller pop-up under the Dock.
pub fn anchor_bottom_right_sized(win: &WebviewWindow, size: Option<(f64, f64)>) -> tauri::Result<()> {
    #[cfg(not(target_os = "macos"))]
    {
        let chosen = alert_place::chosen_monitor(win)?;
        let Some(monitor) = chosen.or(win.current_monitor()?).or(win.primary_monitor()?) else {
            return Ok(());
        };
        let scale = monitor.scale_factor();
        let win_scale = win.scale_factor().unwrap_or(scale);
        let size = match size {
            Some((width, height)) => tauri::LogicalSize::new(width, height),
            None => win.outer_size()?.to_logical::<f64>(win_scale),
        };
        let area = monitor.work_area();
        let rect = (
            f64::from(area.position.x),
            f64::from(area.position.y),
            f64::from(area.size.width),
            f64::from(area.size.height),
        );
        let side = alert_place::prefs(win).0;
        let (x, y) = anchored_physical(rect, scale, (size.width, size.height), side);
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

/// Physical top-left corner anchored to a bottom corner of a monitor's work area.
pub fn anchored_physical(area: (f64, f64, f64, f64), scale: f64, logical_size: (f64, f64), side: Side) -> (i32, i32) {
    let x = alert_place::x_in(side, area.0, area.2, logical_size.0 * scale, MARGIN * scale);
    let y = area.1 + area.3 - (logical_size.1 + MARGIN) * scale;
    (x.round() as i32, y.round() as i32)
}

/// Extra bottom room, in logical pixels, when the work area reserves nothing but the menu bar: that is a macOS Dock
/// set to auto-hide, which pops over the corner the moment the pointer reaches the screen edge.
const DOCK_AUTOHIDE_GAP: f64 = 80.0;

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

/// A hidden window still reports the monitor it last sat on, which may be unplugged or the wrong one; the pop-up
/// goes where the user is looking: the monitor under the pointer, else the widget's, else the primary.
fn alert_monitor(win: &WebviewWindow) -> tauri::Result<Option<tauri::Monitor>> {
    if let Some(m) = alert_place::chosen_monitor(win)? {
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

/// The tallest the pop-up can be and still end above the Dock: the work area minus the corner margin and the gap.
pub fn fit_height(height: f64, work_height: f64, gap: f64) -> f64 {
    let room = work_height - MARGIN - gap;
    // Never below the minimum card nor from a bad measurement (NaN, negative): then the height stays as asked.
    if room.is_finite() && room >= ALERT_HEIGHT.0 {
        height.min(room)
    } else {
        height
    }
}

/// Logical work-area height of the monitor the pop-up will use, with the bottom gap that goes with it.
fn alert_room(win: &WebviewWindow) -> tauri::Result<Option<(f64, f64)>> {
    let Some(monitor) = alert_monitor(win)? else { return Ok(None) };
    let scale = monitor.scale_factor();
    if !(scale.is_finite() && scale > 0.0) {
        return Ok(None);
    }
    let area = monitor.work_area();
    let (origin, bounds) = (area.position.to_logical::<f64>(scale), area.size.to_logical::<f64>(scale));
    let (fp, fs) = (monitor.position().to_logical::<f64>(scale), monitor.size().to_logical::<f64>(scale));
    let gap = bottom_gap(
        (origin.x, origin.y, bounds.width, bounds.height),
        (fp.x, fp.y, fs.width, fs.height),
        cfg!(target_os = "macos"),
    );
    Ok(Some((bounds.height, gap)))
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
    let win_scale = win.scale_factor().unwrap_or(scale);
    let size = match size {
        Some((width, height)) => tauri::LogicalSize::new(width, height),
        None => win.outer_size()?.to_logical::<f64>(win_scale),
    };
    let area = monitor.work_area();
    let origin = area.position.to_logical::<f64>(scale);
    let bounds = area.size.to_logical::<f64>(scale);
    let (fp, fs) = (monitor.position().to_logical::<f64>(scale), monitor.size().to_logical::<f64>(scale));
    let gap = bottom_gap(
        (origin.x, origin.y, bounds.width, bounds.height),
        (fp.x, fp.y, fs.width, fs.height),
        cfg!(target_os = "macos"),
    );

    let x = alert_place::x_in(alert_place::prefs(win).0, origin.x, bounds.width, size.width, MARGIN);
    let y = (origin.y + bounds.height - size.height - gap).max(origin.y);
    Ok(Some((x, y)))
}

/// A window the shell minimized (Win+D, "mostrar área de trabalho") still counts as visible to the OS, so it has to
/// be brought back instead of hidden: with `skipTaskbar` there is no taskbar button to restore it from.
pub fn should_show(visible: bool, minimized: bool) -> bool {
    !visible || minimized
}

pub fn toggle(app: &tauri::AppHandle) -> tauri::Result<()> {
    let Some(win) = app.get_webview_window("main") else {
        return Ok(());
    };
    if !should_show(win.is_visible()?, win.is_minimized()?) {
        return hide(&win);
    }
    show(app)
}

/// Frozen event name: `src/lib/windowShown.ts` pauses the UI-only polls on it (WebView2 keeps the page "visible").
pub const SHOWN_EVENT: &str = "canto://window-shown";

/// Hides the main window and tells its webview, which may not notice on its own.
pub fn hide<R: tauri::Runtime>(win: &tauri::WebviewWindow<R>) -> tauri::Result<()> {
    win.hide()?;
    let _ = win.emit_to(win.label(), SHOWN_EVENT, false);
    crate::resilient::wake_watchers();
    Ok(())
}

pub fn show(app: &tauri::AppHandle) -> tauri::Result<()> {
    let Some(win) = app.get_webview_window("main") else {
        return Ok(());
    };
    // Show alone leaves a minimized window minimized; it must be restored before the placement applies again.
    #[cfg(desktop)]
    if win.is_minimized()? {
        win.unminimize()?;
    }
    // Placement is cosmetic: a failing resize must never leave the widget hidden.
    #[cfg(desktop)]
    let _ = crate::window::state::place(&win);
    win.show()?;
    win.emit_to(win.label(), SHOWN_EVENT, true)?;
    win.set_focus()?;
    crate::resilient::wake_watchers();
    Ok(())
}

pub const ALERT_EVENT: &str = "canto://alert";

pub const ALERT_WINDOW: &str = "alert";

/// Rings in its own window (declared in `tauri.conf.json`, so no webview is created at runtime): the widget
/// stays minimized or locked while the pop-up shows.
pub fn open_alert(app: &tauri::AppHandle, event: AgendaItem) -> tauri::Result<()> {
    if crate::do_not_disturb::quiet(app) {
        crate::focus_mode::hold(app, &event.title);
        return Ok(());
    }
    crate::notification::send(app, &event);
    let Some(state) = app.try_state::<crate::vault::AppState>() else { return Ok(()) };
    {
        let mut current = state.alert.lock_safe();
        alert_queue::push(&mut current, &mut queue(app).0.lock_safe(), event);
    }
    // A full-screen app in front (a game) must keep the foreground: the pop-up rings when it leaves.
    if crate::fullscreen_guard::hold(app) {
        return app.emit(ALERT_EVENT, ());
    }
    present_pending(app)
}

/// Brings the pending alerts to the user: in mini mode the dock lists them (a pop-up would cover the edge strip
/// the user chose to live with), otherwise the pop-up window shows.
pub fn present_pending(app: &tauri::AppHandle) -> tauri::Result<()> {
    #[cfg(desktop)]
    if crate::window::mode::mini_active(app) {
        return app.emit(ALERT_EVENT, ());
    }
    // Also for an alert that waits: the overlay lists every pending one and needs to learn about it.
    present_alert(app)
}

/// Every pending alert, for the overlay to list.
pub fn alert_list(app: &tauri::AppHandle) -> Vec<AgendaItem> {
    let Some(state) = app.try_state::<crate::vault::AppState>() else { return Vec::new() };
    let current = state.alert.lock_safe();
    alert_queue::all(&current, &queue(app).0.lock_safe())
}

/// Dismissing, snoozing or completing an alert drops just that one; the others stay on the overlay.
pub fn take_alert(app: &tauri::AppHandle, id: &str) -> Option<AgendaItem> {
    let state = app.try_state::<crate::vault::AppState>()?;
    let removed = {
        let mut current = state.alert.lock_safe();
        let queue = queue(app);
        let mut pending = queue.0.lock_safe();
        let removed = alert_queue::remove(&mut current, &mut pending, id);
        // Hidden under the lock: an alert ringing in between must not be hidden right after it showed.
        if current.is_none() {
            hide_alert_window(app);
        }
        removed
    };
    // Closed from the widget, the overlay still lists it; next time it shows, the stale card must be gone.
    let _ = app.emit(ALERT_EVENT, ());
    removed
}

/// Drops every pending alert at once — the overlay's "fechar todos" — and hides the window.
pub fn take_all_alerts(app: &tauri::AppHandle) -> Vec<AgendaItem> {
    let Some(state) = app.try_state::<crate::vault::AppState>() else { return Vec::new() };
    let drained = {
        let mut current = state.alert.lock_safe();
        let queue = queue(app);
        let mut pending = queue.0.lock_safe();
        hide_alert_window(app);
        alert_queue::drain(&mut current, &mut pending)
    };
    let _ = app.emit(ALERT_EVENT, ());
    drained
}

/// The overlay found nothing to show: a transparent, always-on-top window with no card would swallow the clicks
/// meant for whatever is under the corner, so it hides unless Rust still holds an alert (then the list returns).
pub fn settle_alert(app: &tauri::AppHandle) -> Vec<AgendaItem> {
    let Some(state) = app.try_state::<crate::vault::AppState>() else {
        hide_alert_window(app);
        return Vec::new();
    };
    let current = state.alert.lock_safe();
    let list = alert_queue::all(&current, &queue(app).0.lock_safe());
    if list.is_empty() {
        hide_alert_window(app);
    }
    list
}

/// The pop-up's width in `tauri.conf.json`; only its height follows the card.
const ALERT_WIDTH: f64 = 520.0;
/// A one-line alert still fits; a meeting with its agenda and guests can grow until here, then its boxes scroll.
pub const ALERT_HEIGHT: (f64, f64) = (96.0, 640.0);

/// The webview measures its card; a bad value must not leave a giant or invisible window over the corner.
pub fn clamp_alert_height(height: f64) -> f64 {
    if height.is_finite() {
        height.clamp(ALERT_HEIGHT.0, ALERT_HEIGHT.1)
    } else {
        ALERT_HEIGHT.1
    }
}

/// The window hugs the card so the rest of the corner stays clickable; it grows upward from the same corner.
pub fn resize_alert(app: &tauri::AppHandle, height: f64) -> tauri::Result<()> {
    if let Some(win) = app.get_webview_window(ALERT_WINDOW) {
        let mut height = clamp_alert_height(height);
        // A tall card grows upward from the bottom of the work area and stops below its top edge, never under the Dock.
        if let Ok(Some((work_height, gap))) = alert_room(&win) {
            height = fit_height(height, work_height, gap);
        }
        win.set_size(LogicalSize::new(ALERT_WIDTH, height))?;
        anchor_bottom_right_sized(&win, Some((ALERT_WIDTH, height)))?;
    }
    Ok(())
}

fn hide_alert_window(app: &tauri::AppHandle) {
    if let Some(win) = app.get_webview_window(ALERT_WINDOW) {
        let _ = win.hide();
        // The pop-up's webview keeps animating while hidden (WebView2 still reports the page as visible).
        let _ = win.emit_to(win.label(), SHOWN_EVENT, false);
    }
}

/// Managed on first use so the queue needs no setup in `lib.rs`; a second `manage` is a no-op.
fn queue(app: &tauri::AppHandle) -> tauri::State<'_, alert_queue::AlertQueue> {
    app.manage(alert_queue::AlertQueue::default());
    app.state()
}

fn present_alert(app: &tauri::AppHandle) -> tauri::Result<()> {
    if let Some(win) = app.get_webview_window(ALERT_WINDOW) {
        if !win.is_visible()? {
            anchor_bottom_right(&win)?;
            win.show()?;
        }
        let _ = win.emit_to(win.label(), SHOWN_EVENT, true);
    }
    app.emit(ALERT_EVENT, ())?;
    Ok(())
}

#[cfg(test)]
mod tests {
    #[test]
    fn autohidden_dock_gets_extra_room_only_on_macos() {
        let full = (0.0, 0.0, 1440.0, 900.0);
        let menu_bar_only = (0.0, 25.0, 1440.0, 875.0);
        assert!(super::bottom_gap(menu_bar_only, full, true) > super::MARGIN);
        assert_eq!(super::bottom_gap(menu_bar_only, full, false), super::MARGIN);
        let dock_bottom = (0.0, 25.0, 1440.0, 800.0);
        assert_eq!(super::bottom_gap(dock_bottom, full, true), super::MARGIN);
        let dock_right = (0.0, 25.0, 1380.0, 875.0);
        assert_eq!(super::bottom_gap(dock_right, full, true), super::MARGIN);
    }

    #[test]
    fn resizing_the_alert_anchors_with_the_new_height_not_the_stale_outer_size() {
        let src = include_str!("mod.rs");
        let body = &src[src.find("pub fn resize_alert(").unwrap()..src.find("fn hide_alert_window(").unwrap()];
        assert!(
            body.contains("anchor_bottom_right_sized(&win, Some("),
            "macOS applies set_size late: outer_size is stale"
        );
    }

    #[test]
    fn a_tall_alert_is_capped_to_the_room_above_the_dock() {
        assert_eq!(super::fit_height(640.0, 875.0, super::MARGIN), 640.0);
        assert_eq!(super::fit_height(640.0, 500.0, super::MARGIN), 468.0);
        // `gap` already holds the bottom margin; the top margin is the other one. An autohidden Dock shrinks the room too.
        assert_eq!(super::fit_height(640.0, 500.0, super::MARGIN + 80.0), 388.0);
        // A screen too small for the minimum leaves the height alone rather than collapsing the card.
        assert_eq!(super::fit_height(300.0, 100.0, super::MARGIN), 300.0);
        assert_eq!(super::fit_height(300.0, -50.0, super::MARGIN), 300.0);
        assert_eq!(super::fit_height(300.0, f64::NAN, super::MARGIN), 300.0);
    }

    #[test]
    fn a_minimized_widget_comes_back_instead_of_hiding() {
        // Win+D minimizes the widget, and the OS still reports it as visible.
        assert!(super::should_show(true, true), "a tray click hid a minimized window instead of restoring it");
        assert!(!super::should_show(true, false), "a window on screen must still hide on a click");
        assert!(super::should_show(false, true));
        assert!(super::should_show(false, false));
    }

    #[test]
    fn showing_restores_a_minimized_window() {
        let src = include_str!("mod.rs").replace('\r', "");
        let body = &src[src.find("pub fn show(").unwrap()..];
        let body = &body[..body.find("\n}\n").unwrap()];
        assert!(body.contains("unminimize()"), "show() alone leaves a minimized window off screen");
        assert!(!body.contains("place(&win)?"), "a failed resize would keep the widget hidden");
    }

    #[test]
    fn alert_rings_in_its_own_window_and_never_shows_the_widget() {
        let src = include_str!("mod.rs");
        let body = &src[src.find("fn present_alert(").unwrap()..src.find("#[cfg(test)]").unwrap()];
        assert!(body.contains("ALERT_WINDOW"));
        assert!(!body.contains("\"main\""), "a pop-up must not open the minimized or locked widget");
    }

    #[test]
    fn alert_never_steals_focus_from_a_fullscreen_game() {
        let src = include_str!("mod.rs");
        let body = &src[src.find("fn present_alert(").unwrap()..src.find("#[cfg(test)]").unwrap()];
        assert!(!body.contains("set_focus"), "a pop-up must not take focus from the app in use");
        let conf: serde_json::Value = serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap();
        let alert = conf["app"]["windows"].as_array().unwrap().iter().find(|w| w["label"] == super::ALERT_WINDOW);
        assert_eq!(alert.unwrap()["focusable"], false, "the pop-up window must not be activated when shown");
    }

    #[test]
    fn the_alert_window_hides_while_the_queue_is_still_locked() {
        // A Windows checkout has CRLF line ends.
        let src = include_str!("mod.rs").replace('\r', "");
        for f in ["fn take_alert(", "fn take_all_alerts(", "fn settle_alert("] {
            let body = &src[src.find(f).unwrap()..];
            let body = &body[..body.find("\n}\n").unwrap()];
            let locked = &body[body.find("alert.lock_safe()").unwrap()..];
            assert!(
                locked.contains("hide_alert_window("),
                "{f} must hide under the lock, or an alert ringing in between ends up hidden"
            );
        }
        let caps = include_str!("../lib.rs");
        assert!(caps.contains("cmd_alerts::alert_settle"), "the empty overlay needs a way to hide its window");
    }

    #[test]
    fn the_alert_window_height_stays_within_bounds() {
        use super::{clamp_alert_height, ALERT_HEIGHT};
        assert_eq!(clamp_alert_height(148.0), 148.0);
        assert_eq!(clamp_alert_height(0.0), ALERT_HEIGHT.0);
        assert_eq!(clamp_alert_height(5000.0), ALERT_HEIGHT.1);
        assert_eq!(clamp_alert_height(f64::NAN), ALERT_HEIGHT.1);
        let conf: serde_json::Value = serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap();
        let alert = conf["app"]["windows"].as_array().unwrap().iter().find(|w| w["label"] == super::ALERT_WINDOW);
        assert_eq!(alert.unwrap()["width"], super::ALERT_WIDTH);
    }

    #[test]
    fn every_rust_hide_of_the_widget_tells_the_webview_so_its_polls_sleep() {
        let src = include_str!("mod.rs");
        let toggle = &src[src.find("pub fn toggle(").unwrap()..src.find("pub const SHOWN_EVENT").unwrap()];
        assert!(toggle.contains("return hide(&win)") && !toggle.contains("win.hide()"));
        let lib = include_str!("../tray.rs");
        let close = &lib[lib.find("CloseRequested").unwrap()..];
        assert!(close[..300].contains("SHOWN_EVENT"), "closing hides the widget: the UI must hear it");
        let ui = include_str!("../../../src/lib/windowShown.ts");
        assert!(ui.contains(&format!("\"{}\"", super::SHOWN_EVENT)), "the UI listens for the same literal");
    }

    #[test]
    fn alert_window_is_declared_and_allowed() {
        let conf: serde_json::Value = serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap();
        let windows = conf["app"]["windows"].as_array().unwrap();
        let alert =
            windows.iter().find(|w| w["label"] == super::ALERT_WINDOW).expect("alert window in tauri.conf.json");
        assert_eq!(alert["visible"], false, "hidden until an alert rings");
        let caps = include_str!("../../capabilities/default.json");
        assert!(caps.contains("\"alert\""), "the pop-up needs the IPC permissions");
    }

    #[test]
    fn the_popup_animation_follows_its_own_window() {
        // WebView2 keeps the alert page "visible" after hide(), so a hidden pop-up would animate for hours.
        let src = include_str!("mod.rs").replace('\r', "");
        let hidden = &src[src.find("fn hide_alert_window(").unwrap()..];
        let hidden = &hidden[..hidden.find("\n}\n").unwrap()];
        assert!(hidden.contains("SHOWN_EVENT"), "a hidden pop-up must be told to stop its animation");
        let shown = &src[src.find("fn present_alert(").unwrap()..src.find("#[cfg(test)]").unwrap()];
        assert!(shown.contains("SHOWN_EVENT, true"), "a shown pop-up must resume its animation");
    }

    #[test]
    fn physical_corner_anchor_scales_margin_and_logical_size() {
        // 4K monitor at 2.0x scale: 420x580 logical + 16px margin -> (872, 1192) physical inset.
        assert_eq!(
            super::anchored_physical((0.0, 0.0, 3840.0, 2080.0), 2.0, (420.0, 580.0), super::Side::Right),
            (2968, 888)
        );
        assert_eq!(
            super::anchored_physical((0.0, 0.0, 3840.0, 2080.0), 2.0, (420.0, 580.0), super::Side::Left),
            (32, 888)
        );
        // Secondary monitor offset to the right at 1.5x scale.
        assert_eq!(
            super::anchored_physical((3840.0, 0.0, 2560.0, 1400.0), 1.5, (420.0, 580.0), super::Side::Right),
            (5746, 506)
        );
    }
}
