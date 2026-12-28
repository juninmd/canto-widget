use super::config::*;
use super::windows::{id_of, in_front, visible};
use super::*;

fn widget(id: &str) -> Widget {
    serde_json::from_value(serde_json::json!({ "id": id, "context": "pc" })).unwrap()
}

fn with(widgets: Vec<Widget>) -> WidgetsConfig {
    let mut cfg = WidgetsConfig::default();
    cfg.arrangements[0].widgets = widgets;
    cfg
}

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-widgets-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn nothing_shows_up_until_the_user_adds_a_widget() {
    let state = WidgetsState::load(&dir("empty"));
    assert_eq!(state.cfg(), WidgetsConfig::default());
    assert!(state.cfg().shown().next().is_none());
}

#[test]
fn an_older_file_gets_the_calm_defaults() {
    let w = widget("a1");
    assert!(w.top && w.on && w.hover && w.hide_fullscreen && !w.locked);
    assert_eq!((w.scale, w.opacity, w.format), (100, 100, Format::Card));
}

#[test]
fn what_the_page_sends_is_cleaned() {
    let odd = Widget {
        name: "  Meu\n dia  ".into(),
        items: vec!["cpu".into(), "rm -rf".into(), "cpu".into(), "clock".into()],
        x: f64::NAN,
        y: 9.0,
        scale: 5,
        opacity: 0,
        monitor: Some("  ".into()),
        ..widget("a1")
    };
    let strange = Widget { context: "bank".into(), ..widget("b2") };
    let cfg = with(vec![odd, widget("a1"), widget("../x"), widget(""), strange]).sanitized();
    let [w] = cfg.widgets() else { panic!("repeated, unsafe and unknown ones go away: {cfg:?}") };
    assert_eq!(w.name, "Meu dia");
    assert_eq!(w.items, ["cpu", "clock"]);
    assert_eq!((w.x, w.y, w.scale, w.opacity), (0.0, 1.0, 80, 40));
    assert_eq!(w.monitor, None);
}

#[test]
fn lists_are_bounded_and_the_arrangement_in_use_always_exists() {
    let many = (0..40).map(|i| widget(&format!("w{i}"))).collect();
    let mut cfg = with(many);
    cfg.current = "gone".into();
    let cfg = cfg.sanitized();
    assert_eq!(cfg.widgets().len(), MAX_WIDGETS);
    assert_eq!(cfg.current, "main");
    let none = WidgetsConfig { current: "x".into(), arrangements: Vec::new() };
    assert_eq!(none.sanitized(), WidgetsConfig::default());
}

#[test]
fn two_arrangements_may_hold_the_same_widget_and_only_the_one_in_use_shows() {
    let mut cfg = with(vec![widget("a1"), Widget { on: false, items: vec!["gmail".into()], ..widget("b2") }]);
    let focus = Arrangement { id: "focus".into(), name: "Foco".into(), widgets: vec![widget("a1")] };
    cfg.arrangements.push(focus);
    let mut cfg = cfg.sanitized();
    assert_eq!(cfg.arrangements.len(), 2);
    assert_eq!(cfg.shown().count(), 1);
    assert!(!cfg.shows("gmail"), "a hidden widget reads nothing");
    cfg.current = "focus".into();
    assert!(cfg.find_mut("b2").is_none());
}

#[test]
fn a_drag_is_saved_only_on_the_drop() {
    let dir = dir("drag");
    let state = WidgetsState::load(&dir);
    state.set(with(vec![widget("a1")])).unwrap();
    state.change("a1", false, |w| w.x = 0.5).unwrap();
    assert_eq!(state.cfg().widgets()[0].x, 0.5);
    assert_eq!(WidgetsState::load(&dir).cfg().widgets()[0].x, 0.0);
    state.change("a1", true, |w| w.y = 0.7).unwrap();
    let back = WidgetsState::load(&dir).cfg();
    assert_eq!((back.widgets()[0].x, back.widgets()[0].y), (0.5, 0.7));
    assert!(state.change("nope", true, |w| w.x = 1.0).unwrap().is_none());
    let _ = std::fs::remove_dir_all(dir);
}

#[test]
fn a_change_cannot_rename_a_widget_into_another() {
    let state = WidgetsState::load(&dir("rename"));
    state.set(with(vec![widget("a1"), widget("b2")])).unwrap();
    let _ = state.change("a1", true, |w| w.id = "b2".into());
    let ids: Vec<String> = state.cfg().widgets().iter().map(|w| w.id.clone()).collect();
    assert_eq!(ids, ["a1", "b2"]);
}

#[test]
fn only_a_widget_window_is_taken_for_one() {
    assert_eq!(id_of("widget-a1"), Some("a1"));
    for other in ["main", "strip", "widget-", "widget-A/..", "xwidget-a1"] {
        assert_eq!(id_of(other), None, "{other}");
    }
}

#[test]
fn bringing_all_to_the_front_wins_over_each_choice_and_over_full_screen() {
    let behind = Widget { top: false, ..widget("a1") };
    assert!(!in_front(&behind, false) && in_front(&behind, true));
    assert!(!visible(&behind, true, false) && visible(&behind, true, true));
    let stays = Widget { hide_fullscreen: false, ..widget("a1") };
    assert!(visible(&stays, true, false));
    assert!(!visible(&Widget { on: false, ..stays }, false, true), "a hidden widget stays hidden");
}

mod place {
    use super::super::place::*;

    const AREA: (f64, f64, f64, f64) = (1920.0, 24.0, 1280.0, 976.0);

    #[test]
    fn the_shares_are_the_edges_and_the_middle_at_any_size() {
        for size in [(120.0, 34.0), (300.0, 420.0)] {
            assert_eq!(origin(AREA, size, (0.0, 0.0), 8.0), (1928.0, 32.0));
            let end = origin(AREA, size, (1.0, 1.0), 8.0);
            assert_eq!((end.0 + size.0, end.1 + size.1), (3192.0, 992.0));
            let mid = origin(AREA, size, (0.5, 0.5), 8.0);
            assert_eq!((mid.0 + size.0 / 2.0, mid.1 + size.1 / 2.0), (2560.0, 512.0));
        }
    }

    #[test]
    fn a_pill_that_opens_into_a_card_still_covers_its_own_place() {
        let (pill, card) = ((160.0, 34.0), (300.0, 400.0));
        for step in 0..=20 {
            let at = f64::from(step) / 20.0;
            let (p, c) = (origin(AREA, pill, (at, at), 8.0), origin(AREA, card, (at, at), 8.0));
            assert!(c.0 <= p.0 + 1e-6 && c.0 + card.0 >= p.0 + pill.0 - 1e-6, "x at {at}");
            assert!(c.1 <= p.1 + 1e-6 && c.1 + card.1 >= p.1 + pill.1 - 1e-6, "y at {at}");
        }
    }

    #[test]
    fn where_it_is_dropped_is_where_it_comes_back() {
        let size = (300.0, 200.0);
        let at = share(AREA, size, (2400.0, 300.0), 8.0);
        let back = origin(AREA, size, at, 8.0);
        assert!((back.0 - 2400.0).abs() < 1e-6 && (back.1 - 300.0).abs() < 1e-6);
        assert_eq!(share(AREA, size, (-500.0, 9000.0), 8.0), (0.0, 1.0), "never off the screen");
        assert_eq!(share((0.0, 0.0, 200.0, 100.0), size, (10.0, 10.0), 8.0), (0.0, 0.0), "no room, no division");
    }

    #[test]
    fn the_magnet_pulls_to_edges_middle_and_neighbours_but_only_from_near() {
        let size = (200.0, 100.0);
        let near = |x, y, others: &[_]| snap(AREA, size, (x, y), others, 8.0, 8.0);
        assert_eq!(near(1923.0, 30.0, &[]), (1928.0, 32.0));
        assert_eq!(near(2457.0, 460.0, &[]), (2460.0, 462.0), "the middle of both axes");
        assert_eq!(near(2200.0, 200.0, &[]), (2200.0, 200.0), "far from everything it goes where it is put");
        let other = (2000.0, 300.0, 200.0, 100.0);
        assert_eq!(near(2204.0, 303.0, &[other]), (2208.0, 300.0), "beside the neighbour, tops aligned");
    }

    #[test]
    fn between_monitors_the_nearest_one_takes_it() {
        let areas = [(0.0, 0.0, 1920.0, 1080.0), (1920.0, 400.0, 1280.0, 720.0)];
        assert_eq!(area_at(&areas, (100.0, 100.0)), Some(0));
        assert_eq!(area_at(&areas, (2500.0, 380.0)), Some(1), "above the shorter monitor");
        assert_eq!(area_at(&[], (0.0, 0.0)), None);
    }

    #[test]
    fn a_bad_measure_never_makes_a_giant_window() {
        assert_eq!(clamp((f64::NAN, f64::INFINITY)), DEFAULT);
        assert_eq!(clamp((1.0, 90_000.0)), (40.0, 1100.0));
    }
}
