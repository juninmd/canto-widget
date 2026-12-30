pub mod alert_place;
pub mod alert_size;
#[cfg(desktop)]
pub mod cursor;
pub mod fit;
#[cfg(desktop)]
pub mod mode;
#[cfg(desktop)]
pub mod neighbours;
#[cfg(desktop)]
pub mod screens;
#[cfg(desktop)]
pub mod sidebar;
#[cfg(desktop)]
pub mod state;

use crate::resilient::LockExt;
use tauri::{Emitter, Manager};

use crate::calendar::AgendaItem;

#[path = "alert_queue.rs"]
mod alert_queue;

pub use alert_place::{
    anchor_bottom_right, anchor_bottom_right_sized, anchored_physical, anchored_position, anchored_position_sized,
    bottom_gap,
};

const MARGIN: f64 = 16.0;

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
    let Some(event) = crate::alerts::lock::scrub(app, event) else { return Ok(()) };
    if crate::do_not_disturb::quiet(app) {
        crate::focus_mode::hold(app, &event.title);
        return Ok(());
    }
    let Some(event) = crate::alerts::lock::scrub(app, event) else { return Ok(()) };
    crate::notification::send(app, &event);
    let Some(state) = app.try_state::<crate::vault::AppState>() else { return Ok(()) };
    {
        let mut current = state.alert.lock_safe();
        let Some(event) = crate::alerts::lock::scrub_event(event, !state.is_unlocked()) else {
            return Ok(());
        };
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
    if !crate::alerts::lock::presentable(app) {
        hide_alert_window(app);
        return Ok(());
    }
    #[cfg(desktop)]
    if crate::window::mode::mini_active(app) {
        return app.emit(ALERT_EVENT, ());
    }
    // The pill lists them on its own window; the corner stays empty.
    #[cfg(desktop)]
    if crate::strip::shows_alerts(app) {
        hide_alert_window(app);
        return app.emit(ALERT_EVENT, ());
    }
    // Also for an alert that waits: the overlay lists every pending one and needs to learn about it.
    present_alert(app)
}

/// Every pending alert, for the overlay to list.
pub fn alert_list(app: &tauri::AppHandle) -> Vec<AgendaItem> {
    let Some(state) = app.try_state::<crate::vault::AppState>() else { return Vec::new() };
    let current = state.alert.lock_safe();
    crate::alerts::lock::readable(app, alert_queue::all(&current, &queue(app).0.lock_safe()))
}

/// The pill was turned on or off, or took the alerts over: whatever still waits moves to where it now belongs.
#[cfg(desktop)]
pub fn move_pending(app: &tauri::AppHandle) {
    if !alert_list(app).is_empty() && !crate::fullscreen_guard::holding(app) {
        let _ = present_pending(app);
    }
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
    let list = crate::alerts::lock::readable(app, alert_queue::all(&current, &queue(app).0.lock_safe()));
    if list.is_empty() {
        hide_alert_window(app);
    }
    list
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
        crate::resilient::wake_watchers();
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
    fn a_minimized_widget_comes_back_instead_of_hiding() {
        // Win+D minimizes the widget, and the OS still reports it as visible.
        assert!(super::should_show(true, true), "a tray click hid a minimized window instead of restoring it");
        assert!(!super::should_show(true, false), "a window on screen must still hide on a click");
        assert!(super::should_show(false, true) && super::should_show(false, false));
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
        assert!(caps.contains("alerts::cmd::alert_settle"), "the empty overlay needs a way to hide its window");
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
        assert!(
            include_str!("../../capabilities/default.json").contains("\"alert\""),
            "the pop-up needs the IPC permissions"
        );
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
}
