//! How big the alert pop-up is: the webview measures what it draws and the window takes that size, from its corner.
use std::sync::atomic::{AtomicBool, Ordering};

use tauri::{LogicalSize, Manager, WebviewWindow};

use super::alert_place::alert_monitor;
use super::{anchor_bottom_right_sized, bottom_gap, ALERT_WINDOW, MARGIN};

/// The card's width in `tauri.conf.json`; the discreet styles send their own.
const ALERT_WIDTH: f64 = 520.0;
/// A one-line alert still fits; a pull request enlarged with its files and comments can grow until here. The page
/// keeps everything else shorter, and both stop at the work area.
pub const ALERT_HEIGHT: (f64, f64) = (96.0, 1100.0);
/// From one icon on the edge to a pull request enlarged with everything about it (`PR_WIDE` in `enlarge.ts`).
const COMPACT_WIDTH: (f64, f64) = (40.0, 1360.0);
const COMPACT_HEIGHT: f64 = 40.0;

/// Whether the pop-up touches the side of the screen (the icons) or keeps the margin. Managed on first use.
#[derive(Default)]
struct Flush(AtomicBool);

/// Room between the window and the side of the screen it is anchored to.
pub fn side_gap(win: &WebviewWindow) -> f64 {
    let flush = win.label() == ALERT_WINDOW
        && win.app_handle().try_state::<Flush>().is_some_and(|f| f.0.load(Ordering::Relaxed));
    if flush {
        0.0
    } else {
        MARGIN
    }
}

/// A bad measure must not leave a giant or invisible window over the corner.
pub fn clamp(height: f64, width: Option<f64>) -> (f64, f64) {
    let one = |v: f64, lo: f64, hi: f64| if v.is_finite() { v.clamp(lo, hi) } else { hi };
    match width {
        Some(width) => (one(width, COMPACT_WIDTH.0, COMPACT_WIDTH.1), one(height, COMPACT_HEIGHT, ALERT_HEIGHT.1)),
        None => (ALERT_WIDTH, one(height, ALERT_HEIGHT.0, ALERT_HEIGHT.1)),
    }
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

/// A row of alerts asks for more than an 800 px screen has; the page stacks what no longer fits beside it.
fn fit_width(width: f64, work_width: f64, gap: f64) -> f64 {
    let room = work_width - 2.0 * gap;
    if room.is_finite() && room >= COMPACT_WIDTH.0 {
        width.min(room)
    } else {
        width
    }
}

/// Logical work area of the monitor the pop-up will use, with the bottom gap that goes with it.
fn alert_room(win: &WebviewWindow) -> tauri::Result<Option<(f64, f64, f64)>> {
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
    Ok(Some((bounds.width, bounds.height, gap)))
}

/// The window hugs what it shows so the rest of the corner stays clickable; it grows upward from the same corner.
pub fn resize(app: &tauri::AppHandle, height: f64, width: Option<f64>, flush: bool) -> tauri::Result<()> {
    let Some(win) = app.get_webview_window(ALERT_WINDOW) else { return Ok(()) };
    app.manage(Flush::default());
    app.state::<Flush>().0.store(flush, Ordering::Relaxed);
    let (mut width, mut height) = clamp(height, width);
    // A tall card grows upward from the bottom of the work area and stops below its top edge, never under the Dock.
    if let Ok(Some((work_width, work_height, gap))) = alert_room(&win) {
        width = fit_width(width, work_width, side_gap(&win));
        height = fit_height(height, work_height, gap);
    }
    super::fit::set_fixed(&win, LogicalSize::new(width, height))?;
    anchor_bottom_right_sized(&win, Some((width, height)))
}

#[cfg(test)]
mod tests {
    use super::super::{anchored_physical, state::Side};
    use super::*;

    #[test]
    fn resizing_the_alert_anchors_with_the_new_height_not_the_stale_outer_size() {
        let src = include_str!("alert_size.rs");
        let body = &src[src.find("pub fn resize(").unwrap()..src.find("#[cfg(test)]").unwrap()];
        assert!(
            body.contains("anchor_bottom_right_sized(&win, Some("),
            "macOS applies set_size late: outer_size is stale"
        );
    }

    #[test]
    fn a_tall_alert_is_capped_to_the_room_above_the_dock() {
        assert_eq!(fit_height(640.0, 875.0, MARGIN), 640.0);
        assert_eq!(fit_height(640.0, 500.0, MARGIN), 468.0);
        // `gap` already holds the bottom margin; the top margin is the other one. An autohidden Dock shrinks the room too.
        assert_eq!(fit_height(640.0, 500.0, MARGIN + 80.0), 388.0);
        // A screen too small for the minimum leaves the height alone rather than collapsing the card.
        assert_eq!(fit_height(300.0, 100.0, MARGIN), 300.0);
        assert_eq!(fit_height(300.0, -50.0, MARGIN), 300.0);
        assert_eq!(fit_height(300.0, f64::NAN, MARGIN), 300.0);
    }

    #[test]
    fn a_row_of_alerts_never_leaves_an_old_800_px_screen() {
        assert_eq!(fit_width(COMPACT_WIDTH.1, 800.0, MARGIN), 768.0);
        assert_eq!(fit_width(COMPACT_WIDTH.1, 800.0, 0.0), 800.0, "icons touch the edge");
        assert_eq!(fit_width(ALERT_WIDTH, 5120.0, MARGIN), ALERT_WIDTH);
        assert_eq!(fit_width(300.0, f64::NAN, MARGIN), 300.0);
    }

    #[test]
    fn the_card_keeps_its_declared_width_and_a_bounded_height() {
        assert_eq!(clamp(148.0, None), (ALERT_WIDTH, 148.0));
        assert_eq!(clamp(0.0, None), (ALERT_WIDTH, ALERT_HEIGHT.0));
        assert_eq!(clamp(5000.0, None), (ALERT_WIDTH, ALERT_HEIGHT.1));
        assert_eq!(clamp(f64::NAN, None), (ALERT_WIDTH, ALERT_HEIGHT.1));
        let conf: serde_json::Value = serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap();
        let alert = conf["app"]["windows"].as_array().unwrap().iter().find(|w| w["label"] == ALERT_WINDOW);
        assert_eq!(alert.unwrap()["width"], ALERT_WIDTH);
    }

    #[test]
    fn a_discreet_alert_is_as_small_as_one_icon_and_never_a_giant() {
        assert_eq!(clamp(46.0, Some(44.0)), (44.0, 46.0), "an invisible border around the icon would eat clicks");
        assert_eq!(clamp(-1.0, Some(0.0)), (COMPACT_WIDTH.0, COMPACT_HEIGHT));
        assert_eq!(clamp(9000.0, Some(f64::INFINITY)), (COMPACT_WIDTH.1, ALERT_HEIGHT.1));
    }

    #[test]
    fn physical_corner_anchor_scales_margin_and_logical_size() {
        // 4K monitor at 2.0x scale: 420x580 logical + 16px margin -> (872, 1192) physical inset.
        assert_eq!(
            anchored_physical((0.0, 0.0, 3840.0, 2080.0), 2.0, (420.0, 580.0), Side::Right, MARGIN),
            (2968, 888)
        );
        assert_eq!(anchored_physical((0.0, 0.0, 3840.0, 2080.0), 2.0, (420.0, 580.0), Side::Left, MARGIN), (32, 888));
        // Secondary monitor offset to the right at 1.5x scale.
        assert_eq!(
            anchored_physical((3840.0, 0.0, 2560.0, 1400.0), 1.5, (420.0, 580.0), Side::Right, MARGIN),
            (5746, 506)
        );
    }
}
