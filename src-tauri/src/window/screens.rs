//! Follows the monitors: one plugged, unplugged or set to another resolution leaves the windows on screen where they
//! were, which may be nowhere. No event says so on every system, so the list is read while something is on screen.
use std::sync::Mutex;
use std::time::Duration;

use tauri::{AppHandle, Emitter, Manager, WebviewWindow};

use super::mode::{is_max, place_mini};
use super::state::{place, Area, WindowState};
use super::{anchor_bottom_right, ALERT_WINDOW};
use crate::resilient::LockExt;
use crate::strip::{self, StripState};

const TICK: Duration = Duration::from_secs(2);
/// Frozen name: `src/lib/screenRoom.ts` listens to it, to grow or shrink what the small windows show.
const SCREENS_EVENT: &str = "canto://screens";

/// The monitors the windows were last placed for.
#[derive(Default)]
pub struct Screens(Mutex<Option<Vec<(Area, f64)>>>);

fn read(app: &AppHandle) -> Vec<(Area, f64)> {
    let list = app.available_monitors().unwrap_or_default();
    list.iter()
        .map(|m| {
            let (p, s) = (m.work_area().position, m.work_area().size);
            ((f64::from(p.x), f64::from(p.y), f64::from(s.width), f64::from(s.height)), m.scale_factor())
        })
        .collect()
}

/// An empty list is a reading that failed or a machine between two monitors: nowhere to place anything yet.
pub fn changed(known: Option<&Vec<(Area, f64)>>, now: &Vec<(Area, f64)>) -> bool {
    !now.is_empty() && known.is_some_and(|k| k != now)
}

/// The monitors are not the ones the windows were placed for: whatever moves them now is the system.
pub fn changing(app: &AppHandle) -> bool {
    app.try_state::<Screens>().is_some_and(|s| changed(s.0.lock_safe().as_ref(), &read(app)))
}

fn on_screen(app: &AppHandle, label: &str) -> Option<WebviewWindow> {
    app.get_webview_window(label).filter(|w| w.is_visible().unwrap_or(false))
}

fn logical_size(win: &WebviewWindow) -> Option<(f64, f64)> {
    let size = win.inner_size().ok()?.to_logical::<f64>(win.scale_factor().ok()?);
    Some((size.width, size.height))
}

fn replace_all(app: &AppHandle) {
    if let (Some(win), Some(state)) = (on_screen(app, "main"), app.try_state::<WindowState>()) {
        // The docked edge may be gone; a tucked sidebar comes out on the new one.
        state.set_dock_area(None);
        state.set_peeking(false);
        let _ = match logical_size(&win).filter(|_| state.cfg().mini && !is_max(&win)) {
            Some(size) => place_mini(&win, size),
            None => place(&win),
        };
    }
    if let Some(win) = on_screen(app, ALERT_WINDOW) {
        let _ = anchor_bottom_right(&win);
    }
    if let (Some(win), Some(state)) = (on_screen(app, strip::WINDOW), app.try_state::<StripState>()) {
        let _ = strip::place::place(&win, logical_size(&win).unwrap_or(strip::place::DEFAULT), &state.cfg());
    }
}

/// WebKitGTK keeps `window.screen` as it was when the page's process started, so there the size goes along.
fn tell(app: &AppHandle) {
    for (label, win) in app.webview_windows() {
        let room = win.current_monitor().ok().flatten().or(win.primary_monitor().ok().flatten()).map(|m| {
            let size = m.work_area().size.to_logical::<f64>(m.scale_factor());
            (size.width.round(), size.height.round())
        });
        let _ = win.emit_to(label, SCREENS_EVENT, room.filter(|_| cfg!(target_os = "linux")));
    }
}

pub fn watch(app: AppHandle) {
    app.manage(Screens::default());
    crate::resilient::supervise("screens", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            // Hidden windows are placed when they show; the widgets follow their own watcher, but want the event.
            let any = app.webview_windows().values().any(|w| w.is_visible().unwrap_or(false));
            if any {
                let (screens, now) = (app.state::<Screens>(), read(&app));
                let moved = {
                    let mut known = screens.0.lock_safe();
                    let moved = changed(known.as_ref(), &now);
                    if !now.is_empty() {
                        *known = Some(now);
                    }
                    moved
                };
                if moved {
                    replace_all(&app);
                    tell(&app);
                }
            }
            seen = crate::resilient::wait_watchers(seen, any.then_some(TICK));
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_another_set_of_monitors_moves_the_windows() {
        let ultrawide = vec![((0.0, 0.0, 3440.0, 1400.0), 1.0)];
        let laptop = vec![((0.0, 0.0, 1366.0, 728.0), 1.0)];
        assert!(!changed(None, &laptop), "the first reading has nothing to compare with");
        assert!(!changed(Some(&laptop), &laptop));
        assert!(changed(Some(&ultrawide), &laptop));
        assert!(changed(Some(&laptop), &vec![((0.0, 0.0, 1366.0, 728.0), 1.25)]), "a new scale is a new screen");
        assert!(!changed(Some(&laptop), &vec![]), "no monitor for a moment is not a place to go");
    }
}
