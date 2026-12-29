//! The sidebar's edge when another monitor starts right there.
use tauri::WebviewWindow;

use super::sidebar::{contains, tucked_x};
use super::state::{Area, Side};

/// Slid past the edge, or, where that is another monitor's screen, narrowed to the strip that stays: slid there it
/// would cover the edge of that screen instead of going away.
pub fn tucked(area: Area, edge: f64, width: f64, side: Side, screens: &[Area]) -> Area {
    let slid = (tucked_x(area, edge, width, side), area.1, width.min(area.2), area.3);
    let past = if side == Side::Right { slid.0 + edge } else { slid.0 };
    let covers =
        |s: &Area| past < s.0 + s.2 && past + slid.2 - edge > s.0 && slid.1 < s.1 + s.3 && slid.1 + slid.3 > s.1;
    if screens.iter().any(|s| !contains(*s, (area.0 + 1.0, area.1 + 1.0)) && covers(s)) {
        return (if side == Side::Right { slid.0 } else { area.0 }, area.1, edge, area.3);
    }
    slid
}

/// Every monitor whole, in the unit of `work_area`.
pub fn screens(win: &WebviewWindow) -> Vec<Area> {
    let list = win.available_monitors().unwrap_or_default();
    list.iter()
        .map(|m| {
            let f = if cfg!(target_os = "macos") { m.scale_factor() } else { 1.0 };
            let (p, s) = (m.position(), m.size());
            (f64::from(p.x) / f, f64::from(p.y) / f, f64::from(s.width) / f, f64::from(s.height) / f)
        })
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    const AREA: Area = (0.0, 0.0, 1920.0, 1040.0);
    const SECOND: Area = (1920.0, 40.0, 1280.0, 1000.0);

    #[test]
    fn between_two_monitors_it_narrows_instead_of_covering_the_other_screen() {
        let screens = [(0.0, 0.0, 1920.0, 1080.0), (1920.0, 40.0, 1280.0, 1040.0)];
        assert_eq!(tucked(AREA, 2.0, 420.0, Side::Right, &screens), (1918.0, 0.0, 2.0, 1040.0));
        assert_eq!(tucked(SECOND, 2.0, 420.0, Side::Left, &screens), (1920.0, 40.0, 2.0, 1000.0));
        // The outer edges have nothing beyond them, and neither has a single monitor.
        assert_eq!(tucked(AREA, 2.0, 420.0, Side::Left, &screens), (-418.0, 0.0, 420.0, 1040.0));
        assert_eq!(tucked(SECOND, 2.0, 420.0, Side::Right, &screens), (3198.0, 40.0, 420.0, 1000.0));
        assert_eq!(tucked(AREA, 2.0, 420.0, Side::Right, &screens[..1]), (1918.0, 0.0, 420.0, 1040.0));
    }
}
