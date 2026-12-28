//! One window per widget, made while it is on and destroyed when it is not. Only the watcher in `mod.rs` makes, shows
//! and destroys them, so two callers never build the same one.
use std::collections::HashMap;

use tauri::{AppHandle, Emitter, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::resilient::LockExt;
use crate::strip::frame::{layer, put};
use crate::strip::place::{target_monitor, unit_area};
use crate::widgets::{place, Widget, WidgetsState};

pub const PREFIX: &str = "widget-";
/// Tells one widget's page whether the cursor is over it.
#[cfg(target_os = "macos")]
const HOVER_EVENT: &str = "widget-hover";

/// Wayland lets no app choose where a window goes nor its layer, which is all a widget is about.
pub fn supported() -> bool {
    !crate::window::sidebar::is_wayland()
}

pub fn label(id: &str) -> String {
    format!("{PREFIX}{id}")
}

pub fn id_of(label: &str) -> Option<&str> {
    label.strip_prefix(PREFIX).filter(|id| crate::widgets::config::valid_id(id))
}

/// The widget windows that exist now, by widget id.
pub fn open(app: &AppHandle) -> HashMap<String, WebviewWindow> {
    app.webview_windows().into_iter().filter_map(|(l, w)| Some((id_of(&l)?.to_string(), w))).collect()
}

/// In front of everything while `peek` lasts, else where the user put it.
pub fn in_front(w: &Widget, peek: bool) -> bool {
    w.top || peek
}

/// A full-screen app keeps the screen to itself unless this widget was told to stay.
pub fn visible(w: &Widget, fullscreen_app: bool, peek: bool) -> bool {
    w.on && (peek || !(w.hide_fullscreen && fullscreen_app))
}

/// Same traits as the mini-dashboard's window in `tauri.conf.json`: no frame, no taskbar, no focus.
fn create(app: &AppHandle, w: &Widget) -> tauri::Result<WebviewWindow> {
    let mut config = app
        .config()
        .app
        .windows
        .iter()
        .find(|c| c.label == crate::strip::WINDOW)
        .cloned()
        .ok_or(tauri::Error::WindowNotFound)?;
    config.label = label(&w.id);
    config.url = WebviewUrl::App(format!("index.html?widget={}", w.id).into());
    (config.width, config.height) = place::DEFAULT;
    config.always_on_top = false;
    WebviewWindowBuilder::from_config(app, &config)?.build()
}

/// Puts the window where its widget says, at the size its page last measured.
pub fn position(win: &WebviewWindow, w: &Widget, size: (f64, f64)) -> tauri::Result<()> {
    let Some(monitor) = target_monitor(win, w.monitor.as_deref())? else { return Ok(()) };
    let (area, scale) = unit_area(&monitor);
    let size = place::clamp(size);
    let at = place::origin(area, (size.0 * scale, size.1 * scale), (w.x, w.y), place::GAP * scale);
    if !settled(win, size, scale, at) {
        put(win, size, scale, at)?;
    }
    Ok(())
}

/// Already there, give or take a rounding: the watcher asks every two seconds and must not shake the window.
fn settled(win: &WebviewWindow, size: (f64, f64), scale: f64, at: (f64, f64)) -> bool {
    let Some((x, y, w, h)) = rect(win) else { return false };
    let near = |a: f64, b: f64| (a - b).abs() <= 1.0;
    near(x, at.0) && near(y, at.1) && near(w, size.0 * scale) && near(h, size.1 * scale)
}

/// Where the window is, in the unit of `unit_area`.
pub fn rect(win: &WebviewWindow) -> Option<crate::window::state::Area> {
    let (p, s) = (win.outer_position().ok()?, win.outer_size().ok()?);
    let f = if cfg!(target_os = "macos") { win.scale_factor().ok()? } else { 1.0 };
    Some((f64::from(p.x) / f, f64::from(p.y) / f, f64::from(s.width) / f, f64::from(s.height) / f))
}

/// Makes the windows match the config, the full-screen state and `peek`. Idempotent.
pub fn sync(app: &AppHandle) {
    let Some(state) = app.try_state::<WidgetsState>() else { return };
    let (cfg, peek, busy) = (state.cfg(), state.peek(), crate::fullscreen_guard::holding(app));
    let mut windows = open(app);
    for w in cfg.shown() {
        let win = match windows.remove(&w.id).map_or_else(|| create(app, w), Ok) {
            Ok(win) => win,
            Err(e) => {
                eprintln!("widget {}: {e}", w.id);
                continue;
            }
        };
        let (size, front) = (state.size(&w.id), in_front(w, peek));
        if state.seen.lock_safe().get(&w.id) != Some(&front) && layer(&win, front).is_ok() {
            state.seen.lock_safe().insert(w.id.clone(), front);
        }
        if !state.dragging() {
            let _ = position(&win, w, size);
        }
        show(&win, visible(w, busy, peek));
    }
    // Whatever is left belongs to a widget that was switched off, removed or left in another arrangement.
    for (id, win) in windows {
        let _ = win.destroy();
        state.forget(&id);
    }
}

fn show(win: &WebviewWindow, on: bool) {
    if win.is_visible().unwrap_or(false) == on {
        return;
    }
    let done = if on { win.show() } else { win.hide() };
    if done.is_ok() {
        // WebView2 keeps animating a hidden page; the UI listens for this to stop polling.
        let _ = win.emit_to(win.label(), crate::window::SHOWN_EVENT, on);
    }
}

/// An inactive window on macOS gets no mouse enter/leave from the webview, so the cursor is read from here.
#[cfg(target_os = "macos")]
pub fn watch_hover(app: AppHandle) {
    use std::time::Duration;
    crate::resilient::supervise("widgets-hover", move || {
        let mut last: Option<String> = None;
        let mut seen = crate::resilient::wake_revision();
        loop {
            let windows = open(&app);
            let under = app.cursor_position().ok().and_then(|c| {
                windows.iter().find_map(|(id, w)| {
                    let (p, s) = (w.outer_position().ok()?, w.outer_size().ok()?);
                    let size = (f64::from(s.width), f64::from(s.height));
                    let over = crate::strip::place::inside((c.x, c.y), (f64::from(p.x), f64::from(p.y)), size);
                    (over && w.is_visible().unwrap_or(false)).then(|| id.clone())
                })
            });
            if under != last {
                for (id, on) in [(last.take(), false), (under.clone(), true)] {
                    if let Some(w) = id.and_then(|id| windows.get(&id)) {
                        let _ = w.emit_to(w.label(), HOVER_EVENT, on);
                    }
                }
                last = under;
            }
            let any = !windows.is_empty();
            seen = crate::resilient::wait_watchers(seen, any.then_some(Duration::from_millis(100)));
        }
    });
}
