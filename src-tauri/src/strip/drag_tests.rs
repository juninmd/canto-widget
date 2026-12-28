use super::*;
use crate::strip::StripConfig;

const AREA: Area = (0.0, 40.0, 1920.0, 1000.0);

#[test]
fn near_an_edge_the_drop_puts_the_pill_back_on_it() {
    assert_eq!(settle(AREA, 48.0, 32.0, 12.0), (Edge::Top, None));
    assert_eq!(settle(AREA, 1003.0, 32.0, 12.0), (Edge::Bottom, None));
    assert_eq!(settle(AREA, -200.0, 32.0, 12.0), (Edge::Top, None), "above the screen is the top edge");
}

#[test]
fn elsewhere_it_stays_put_and_the_details_open_to_the_roomier_side() {
    let (edge, pos) = settle(AREA, 300.0, 32.0, 12.0);
    assert_eq!(edge, Edge::Top);
    assert_eq!(free_top(AREA, 32.0, edge, pos.unwrap()), 300.0);
    assert_eq!(free_top(AREA, 400.0, edge, pos.unwrap()), 300.0, "it grows down, so its top doesn't move");

    let (edge, pos) = settle(AREA, 800.0, 32.0, 12.0);
    assert_eq!(edge, Edge::Bottom);
    assert_eq!(free_top(AREA, 32.0, edge, pos.unwrap()), 800.0);
    assert_eq!(free_top(AREA, 400.0, edge, pos.unwrap()), 432.0, "it grows up, so its bottom doesn't move");
}

#[test]
fn details_taller_than_the_room_stay_on_the_screen() {
    let top = free_top(AREA, 700.0, Edge::Top, 0.45);
    assert_eq!(top, 340.0);
    assert_eq!(free_top(AREA, 5000.0, Edge::Bottom, 0.9), AREA.1, "taller than the screen starts at its top");
}

#[test]
fn a_file_from_before_keeps_the_pill_on_its_edge_and_above_the_windows() {
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true,"edge":"bottom","pos":0.2}"#).unwrap();
    assert_eq!((cfg.edge, cfg.pos, cfg.pos_y, cfg.top), (Edge::Bottom, Some(0.2), None, true));
    let odd = StripConfig { pos_y: Some(7.0), ..Default::default() };
    assert_eq!(odd.sanitized().pos_y, Some(1.0));
    let nan = StripConfig { pos_y: Some(f64::NAN), ..Default::default() };
    assert_eq!(nan.sanitized().pos_y, None);
}
