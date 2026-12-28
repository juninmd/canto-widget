//! Pure geometry: where a widget sits, and where a drag lets it land.
use crate::window::state::Area;

/// Room kept from the edges of the work area and between neighbours, in logical px.
pub const GAP: f64 = 8.0;
/// How near an edge or a neighbour pulls a dragged widget, in logical px.
pub const MAGNET: f64 = 8.0;
pub const DEFAULT: (f64, f64) = (248.0, 34.0);
const MIN: (f64, f64) = (40.0, 24.0);
const MAX: (f64, f64) = (560.0, 1100.0);

/// The page measures itself; a bad value must not make a giant or invisible window.
pub fn clamp(size: (f64, f64)) -> (f64, f64) {
    let one = |v: f64, lo: f64, hi: f64, or: f64| if v.is_finite() { v.clamp(lo, hi) } else { or };
    (one(size.0, MIN.0, MAX.0, DEFAULT.0), one(size.1, MIN.1, MAX.1, DEFAULT.1))
}

fn room(area: f64, size: f64, gap: f64) -> f64 {
    (area - size - 2.0 * gap).max(0.0)
}

/// `at` is a share of the room left, so 0, 0.5 and 1 are the edges and the middle at any size, and a pill that grows
/// into a card always covers the place where the pill was.
pub fn origin(area: Area, size: (f64, f64), at: (f64, f64), gap: f64) -> (f64, f64) {
    (area.0 + gap + at.0 * room(area.2, size.0, gap), area.1 + gap + at.1 * room(area.3, size.1, gap))
}

/// The share under a window whose corner is at `corner`; the way back from `origin`.
pub fn share(area: Area, size: (f64, f64), corner: (f64, f64), gap: f64) -> (f64, f64) {
    let one =
        |v: f64, start: f64, room: f64| if room <= 0.0 { 0.0 } else { ((v - start - gap) / room).clamp(0.0, 1.0) };
    (one(corner.0, area.0, room(area.2, size.0, gap)), one(corner.1, area.1, room(area.3, size.1, gap)))
}

/// The nearest of `lines` (where it is, and which part of the widget lands on it: 0 its start, 1 its end).
fn pull(at: f64, size: f64, lines: impl Iterator<Item = (f64, f64)>, reach: f64) -> f64 {
    let by = lines
        .map(|(line, part)| line - (at + size * part))
        .filter(|d| d.abs() < reach)
        .min_by(|a, b| a.abs().total_cmp(&b.abs()));
    at + by.unwrap_or(0.0)
}

/// Sticks a dragged widget to the edges, the middle and the sides of the others (`(x, y, w, h)`).
pub fn snap(area: Area, size: (f64, f64), corner: (f64, f64), others: &[Area], gap: f64, reach: f64) -> (f64, f64) {
    let edges = |start: f64, len: f64| [(start + gap, 0.0), (start + len / 2.0, 0.5), (start + len - gap, 1.0)];
    let sides = |start: f64, len: f64| [(start, 0.0), (start + len, 1.0), (start + len + gap, 0.0), (start - gap, 1.0)];
    let xs = edges(area.0, area.2).into_iter().chain(others.iter().flat_map(|o| sides(o.0, o.2)));
    let ys = edges(area.1, area.3).into_iter().chain(others.iter().flat_map(|o| sides(o.1, o.3)));
    (pull(corner.0, size.0, xs, reach), pull(corner.1, size.1, ys, reach))
}

/// Index of the area under `point`, else the nearest one: a drag can pass over a hole between monitors.
pub fn area_at(areas: &[Area], point: (f64, f64)) -> Option<usize> {
    let away = |a: &Area| {
        let dx = (a.0 - point.0).max(point.0 - (a.0 + a.2)).max(0.0);
        let dy = (a.1 - point.1).max(point.1 - (a.1 + a.3)).max(0.0);
        dx * dx + dy * dy
    };
    areas.iter().enumerate().min_by(|(_, a), (_, b)| away(a).total_cmp(&away(b))).map(|(i, _)| i)
}
