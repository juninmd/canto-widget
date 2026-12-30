//! A window that fits its screen: the size a small monitor allows, and a size GTK really applies.
use std::time::{Duration, Instant};

use tauri::{LogicalSize, WebviewWindow};

use super::alert_place::alert_monitor;
use super::mode::NORMAL_MIN;
use super::state::close_to;
use super::MARGIN;

/// The events of a `place` arrive one by one, and halfway through the window is at a place nobody chose.
const SETTLE: Duration = Duration::from_millis(600);

/// The size and corner `place` picked because the user's own did not fit; both come back when they fit again.
#[derive(Debug, Default)]
pub struct Fallback {
    size: Option<(f64, f64)>,
    corner: Option<(f64, f64)>,
    placed: Option<Instant>,
}

impl Fallback {
    pub fn placing(&mut self) {
        *self = Self { placed: Some(Instant::now()), ..Self::default() };
    }

    pub fn chose(&mut self, size: Option<(f64, f64)>, corner: Option<(f64, f64)>) {
        (self.size, self.corner) = (size, corner);
    }

    pub fn settling(&self) -> bool {
        self.placed.is_some_and(|at| at.elapsed() < SETTLE)
    }

    /// Whether the size and the corner of the window now are the fallback's, not a resize or a drag.
    pub fn ours(&self, size: (f64, f64), corner: (f64, f64)) -> (bool, bool) {
        (self.size.is_some_and(|s| close_to(s, size)), self.corner.is_some_and(|c| close_to(c, corner)))
    }
}

/// The biggest the window can be on a work area this big, keeping the corner's margin on every side.
pub fn within(size: (f64, f64), room: (f64, f64)) -> (f64, f64) {
    let one = |v: f64, room: f64| if room > 2.0 * MARGIN { v.min(room - 2.0 * MARGIN) } else { v };
    (one(size.0, room.0), one(size.1, room.1))
}

/// `within` for the monitor the window is about to be anchored to.
pub fn on_monitor(win: &WebviewWindow, size: (f64, f64)) -> tauri::Result<(f64, f64)> {
    let Some(monitor) = alert_monitor(win)? else { return Ok(size) };
    let room = monitor.work_area().size.to_logical::<f64>(monitor.scale_factor());
    Ok(within(size, (room.width, room.height)))
}

/// `size` is the one about to be set: on a screen too small for the usual minimum, it is the minimum too.
pub fn restore_limits(win: &WebviewWindow, size: (f64, f64)) -> tauri::Result<()> {
    win.set_resizable(true)?;
    win.set_max_size(None::<LogicalSize<f64>>)?;
    win.set_min_size(Some(LogicalSize::new(NORMAL_MIN.0.min(size.0), NORMAL_MIN.1.min(size.1))))
}

/// Sizes a window the user can't resize. GTK never makes one smaller than it was born, which left it hanging off the
/// screen; equal limits keep it as fixed as before.
pub fn set_fixed(win: &WebviewWindow, size: impl Into<tauri::Size>) -> tauri::Result<()> {
    let size = size.into();
    if cfg!(target_os = "linux") {
        win.set_resizable(true)?;
        win.set_min_size(Some(size))?;
        win.set_max_size(Some(size))?;
    } else {
        win.set_resizable(false)?;
        win.set_min_size(None::<LogicalSize<f64>>)?;
    }
    win.set_size(size)
}

/// `size` when the window is about to take it, else the one it has.
pub fn about_to_be(win: &WebviewWindow, size: Option<(f64, f64)>, scale: f64) -> tauri::Result<LogicalSize<f64>> {
    match size {
        Some((width, height)) => Ok(LogicalSize::new(width, height)),
        None => Ok(win.outer_size()?.to_logical(win.scale_factor().unwrap_or(scale))),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_short_screen_shrinks_the_window_so_its_title_bar_stays_on_it() {
        // 800x600 with a 40 px panel: at 580 px tall, the title bar was 36 px above the screen.
        assert_eq!(within((420.0, 580.0), (800.0, 560.0)), (420.0, 528.0));
        // 1366x768 at 150%, a common laptop.
        assert_eq!(within((420.0, 580.0), (910.0, 472.0)), (420.0, 440.0));
        assert_eq!(within((420.0, 580.0), (3440.0, 1400.0)), (420.0, 580.0));
        assert_eq!(within((420.0, 580.0), (0.0, 0.0)), (420.0, 580.0), "a bad reading must not hide the window");
    }

    #[test]
    fn what_the_app_chose_for_a_small_screen_is_not_taken_for_the_users_choice() {
        let mut f = Fallback::default();
        assert_eq!(f.ours((420.0, 528.0), (364.0, 16.0)), (false, false));
        f.chose(Some((420.0, 528.0)), Some((364.0, 16.0)));
        assert_eq!(f.ours((420.0, 528.0), (364.0, 16.0)), (true, true));
        assert_eq!(f.ours((420.0, 528.0), (100.0, 16.0)), (true, false), "a drag is the user's");
        assert_eq!(f.ours((500.0, 500.0), (364.0, 16.0)), (false, true), "so is a resize");
    }

    #[test]
    fn the_events_of_a_placement_are_not_a_drag() {
        let mut f = Fallback::default();
        assert!(!f.settling());
        f.placing();
        assert!(f.settling());
    }
}
