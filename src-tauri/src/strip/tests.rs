use super::snapshot::next_event;
use super::*;
use crate::calendar::AgendaItem;

const NOW: i64 = 1_789_700_400_000; // 2026-09-18T03:00:00Z

fn event(title: &str, start: &str, end: &str, all_day: bool) -> AgendaItem {
    AgendaItem {
        id: title.into(),
        title: title.into(),
        start: start.into(),
        end: end.into(),
        all_day,
        ..Default::default()
    }
}

#[test]
fn old_or_empty_files_keep_the_pill_off_with_the_default_items() {
    let cfg: StripConfig = serde_json::from_str("{}").unwrap();
    assert_eq!(cfg, StripConfig::default());
    assert!(!cfg.enabled, "a new option never appears on the screen by itself");
    assert_eq!(cfg.edge, Edge::Top);
}

#[test]
fn an_empty_choice_stays_empty_and_unknown_names_go_away() {
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true,"items":[]}"#).unwrap();
    assert!(cfg.items.is_empty(), "switching every item off is a choice, not a missing key");
    let raw = ["event".into(), "nope".into(), "cpu".into(), "cpu".into()];
    assert_eq!(known(&raw), ["event", "cpu"], "the user's own order, no duplicates");
}

#[test]
fn the_choice_survives_a_restart() {
    let dir = std::env::temp_dir().join(format!("canto-strip-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let state = StripState::load(&dir);
    let cfg = StripConfig {
        enabled: true,
        edge: Edge::Bottom,
        items: vec!["memory".into(), "x".into()],
        monitor: Some("DP-2".into()),
        ..Default::default()
    };
    assert_eq!(state.set(cfg).unwrap().items, ["memory"]);
    let back = StripState::load(&dir).cfg();
    assert!(back.enabled && back.edge == Edge::Bottom);
    assert_eq!(back.items, ["memory"]);
    assert_eq!(back.monitor.as_deref(), Some("DP-2"));
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn the_pill_is_centered_and_flush_with_the_chosen_edge() {
    let area = (0.0, 40.0, 1920.0, 1000.0);
    assert_eq!(place::origin(area, (240.0, 32.0), Edge::Top), (840.0, 40.0));
    assert_eq!(place::origin(area, (240.0, 32.0), Edge::Bottom), (840.0, 1008.0));
    let second = (1920.0, 0.0, 1280.0, 1000.0);
    assert_eq!(place::origin(second, (200.0, 30.0), Edge::Top).0, 2460.0, "the second monitor's own work area");
}

#[test]
fn a_size_the_webview_cannot_have_is_clamped() {
    assert_eq!(place::clamp((f64::NAN, -5.0)), (place::DEFAULT.0, 20.0));
    assert_eq!(place::clamp((9999.0, 9999.0)), (1080.0, 1100.0));
    assert_eq!(place::clamp((300.0, 40.0)), (300.0, 40.0));
}

#[test]
fn a_full_screen_app_or_the_option_off_hides_it() {
    assert!(place::wanted(true, false));
    assert!(!place::wanted(true, true), "a game keeps the screen to itself");
    assert!(!place::wanted(false, false));
}

#[test]
fn the_next_event_counts_minutes_rounding_up_and_skips_all_day_and_past_ones() {
    let items = [
        event("holiday", "2026-09-18", "2026-09-19", true),
        event("done", "2026-09-18T01:00:00Z", "2026-09-18T02:00:00Z", false),
        event("daily", "2026-09-18T03:14:10Z", "2026-09-18T03:30:00Z", false),
    ];
    let next = next_event(&items, NOW).unwrap();
    assert_eq!((next.title.as_str(), next.in_min), ("daily", 15));
    assert!(!next.meet);
}

#[test]
fn an_event_under_way_reads_zero_and_an_unparsable_one_is_skipped() {
    let items = [event("bad", "x", "y", false), event("now", "2026-09-18T02:50:00Z", "2026-09-18T03:20:00Z", false)];
    assert_eq!(next_event(&items, NOW).unwrap().in_min, 0);
    assert!(next_event(&[], NOW).is_none());
}

#[test]
fn the_window_is_declared_hidden_unfocusable_and_allowed() {
    let conf: serde_json::Value = serde_json::from_str(include_str!("../../tauri.conf.json")).unwrap();
    let windows = conf["app"]["windows"].as_array().unwrap();
    let win = windows.iter().find(|w| w["label"] == WINDOW).expect("strip window in tauri.conf.json");
    assert_eq!(win["visible"], false, "hidden until the option is on");
    assert_eq!(win["focusable"], false, "the pill must never take focus from the app in use");
    assert_eq!(win["skipTaskbar"], true);
    assert!(include_str!("../../capabilities/default.json").contains("\"strip\""));
}

#[test]
fn the_pill_never_asks_the_network_or_the_disk_for_its_numbers() {
    let src = include_str!("snapshot.rs");
    let body = &src[src.find("pub fn build(").unwrap()..];
    for banned in ["review_requested_total", "forecast(", "read_json", "reqwest"] {
        assert!(!body.contains(banned), "{banned} would make a 2 s poll hit the network or the disk");
    }
}

#[test]
fn a_chosen_monitor_is_found_by_name_and_an_unplugged_one_falls_back() {
    let labels = ["DP-1".to_string(), place::monitor_label(1, None), place::monitor_label(2, Some(""))];
    assert_eq!(labels[1], "Monitor 2");
    assert_eq!(place::pick(&labels, Some("Monitor 2")), Some(1));
    assert_eq!(place::pick(&labels, Some("HDMI-9")), None, "unplugged: the widget's own monitor");
    assert_eq!(place::pick(&labels, None), None);
    assert_eq!(place::pick(&labels, Some("")), None);
}

#[test]
fn the_new_items_are_known_and_old_files_have_no_monitor() {
    assert_eq!(known(&["battery".into(), "tasks".into(), "cpu".into()]), ["battery", "tasks", "cpu"]);
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true}"#).unwrap();
    assert_eq!(cfg.monitor, None);
}

#[test]
fn an_old_file_gets_the_default_look_and_a_bad_opacity_is_clamped() {
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true,"items":["cpu"]}"#).unwrap();
    assert_eq!(cfg.density, Density::Comfortable);
    assert!(cfg.icons && cfg.charts && !cfg.labels);
    assert_eq!(cfg.opacity, 100);
    let raw = StripConfig { opacity: 5, monitor: Some("  ".into()), ..cfg.clone() }.sanitized();
    assert_eq!(raw.opacity, 40, "an invisible pill would look like a bug");
    assert_eq!(raw.monitor, None);
    assert_eq!(StripConfig { opacity: 250, ..cfg }.sanitized().opacity, 100);
}

#[test]
fn every_item_of_the_vocabulary_survives_and_keeps_its_place() {
    let all: Vec<String> = ITEMS.iter().rev().map(|s| s.to_string()).collect();
    assert_eq!(known(&all), all);
}

#[test]
fn the_pill_can_sit_at_either_corner_with_a_gap() {
    let area = (0.0, 40.0, 1920.0, 1000.0);
    let size = (240.0, 32.0);
    assert_eq!(place::origin_at(area, size, Edge::Top, Align::Start, 8.0), (8.0, 48.0));
    assert_eq!(place::origin_at(area, size, Edge::Bottom, Align::End, 8.0), (1672.0, 1000.0));
    assert_eq!(place::origin_at(area, size, Edge::Top, Align::Center, 0.0), place::origin(area, size, Edge::Top));
}

#[test]
fn new_look_keys_fall_back_and_are_clamped() {
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true}"#).unwrap();
    assert_eq!((cfg.align, cfg.gap, cfg.scale, cfg.surface), (Align::Center, 0, 100, Surface::Solid));
    assert!(cfg.dividers && cfg.hover && cfg.hide_fullscreen);
    assert_eq!((cfg.refresh, cfg.columns), (2, 2));
    let wild = StripConfig { gap: 200, scale: 10, refresh: 0, columns: 9, ..StripConfig::default() }.sanitized();
    assert_eq!((wild.gap, wild.scale, wild.refresh, wild.columns), (64, 80, 1, 2));
}

#[test]
fn the_cursor_is_over_the_window_only_inside_its_rectangle() {
    assert!(place::inside((10.0, 5.0), (0.0, 0.0), (240.0, 32.0)));
    assert!(!place::inside((240.0, 5.0), (0.0, 0.0), (240.0, 32.0)), "the far edge belongs to the next pixel");
    assert!(!place::inside((10.0, -1.0), (0.0, 0.0), (240.0, 32.0)));
}

#[test]
fn a_dragged_pill_follows_the_cursor_but_never_leaves_the_area() {
    let area = (100.0, 40.0, 1000.0, 600.0);
    let size = (200.0, 32.0);
    assert_eq!(place::origin_dragged(area, size, Edge::Top, 0.5, 0.0), (500.0, 40.0));
    assert_eq!(place::origin_dragged(area, size, Edge::Top, 0.0, 8.0).0, 108.0, "held at the left gap");
    assert_eq!(place::origin_dragged(area, size, Edge::Bottom, 1.0, 8.0), (892.0, 600.0), "held at the right gap");
    assert_eq!(place::origin_dragged(area, size, Edge::Top, 9.0, 0.0).0, 900.0, "a wild value is clamped");
    let second = (1920.0, 0.0, 1000.0, 600.0);
    assert_eq!(place::origin_dragged(second, size, Edge::Top, 0.5, 0.0).0, 2320.0, "the second monitor's own area");
}

#[test]
fn the_drag_position_is_a_fraction_of_the_width_and_survives_a_bad_file() {
    let area = (100.0, 40.0, 1000.0, 600.0);
    assert_eq!(place::pos_of(area, 600.0), 0.5);
    assert_eq!(place::pos_of(area, -50.0), 0.0);
    assert_eq!(place::pos_of(area, 5000.0), 1.0);
    let cfg: StripConfig = serde_json::from_str(r#"{"pos":0.25}"#).unwrap();
    assert_eq!(cfg.sanitized().pos, Some(0.25));
    assert_eq!(StripConfig { pos: Some(7.0), ..StripConfig::default() }.sanitized().pos, Some(1.0));
    assert_eq!(StripConfig { pos: Some(f64::NAN), ..StripConfig::default() }.sanitized().pos, None);
    assert_eq!(StripConfig::default().pos, None, "an old file keeps its side");
}

#[test]
fn strip_watchers_stay_idle_when_disabled_or_hidden() {
    let mut cfg = StripConfig::default();
    assert!(!sync_active(&cfg));
    assert!(!hover_active(&cfg, true));
    cfg.enabled = true;
    assert!(sync_active(&cfg));
    assert!(hover_active(&cfg, true));
    assert!(!hover_active(&cfg, false));
}
