use super::*;

#[test]
fn only_a_street_address_counts_as_somewhere_to_go() {
    assert!(is_place("Rua Exemplo, 120 - Centro"));
    assert!(!is_place(""));
    assert!(!is_place("   "));
    assert!(!is_place("https://meet.google.com/abc-defg"));
    assert!(!is_place("Microsoft Teams Meeting"));
    assert!(!is_place("Zoom"));
    assert!(!is_place("Online"));
    assert!(!is_place(&"a".repeat(201)));
}

#[test]
fn leaving_time_is_the_start_minus_the_drive_and_the_margin() {
    let start = 1_800_000_000_000;
    assert_eq!(leave_at(start, 28, 10), start - 38 * 60_000);
    assert_eq!(leave_at(start, 0, 0), start);
}

#[test]
fn it_rings_from_the_leaving_time_until_the_start_and_never_after() {
    let (start, leave) = (10_000_000, 7_000_000);
    assert!(!should_ring(leave - 1, start, leave), "too early");
    assert!(should_ring(leave, start, leave));
    assert!(should_ring(start - 1, start, leave), "a late look still warns once");
    assert!(!should_ring(start, start, leave), "once it started, leaving is moot");
}

#[test]
fn the_start_is_read_as_written_with_the_events_own_offset() {
    assert_eq!(clock_of("2026-12-14T14:30:00-03:00"), "14:30");
    assert_eq!(clock_of("2026-12-14T09:05:00+09:00"), "09:05");
    assert_eq!(clock_of("short"), "");
    let (_, body) = message("Almoço com cliente", "2026-12-14T14:30:00-03:00", 41);
    assert!(body.contains("14:30") && body.contains("41 min") && body.contains("Almoço com cliente"));
}

#[test]
fn each_meeting_rings_once() {
    let state = LeaveState::default();
    assert!(!state.rung("a"));
    assert!(state.first_ring("a"));
    assert!(!state.first_ring("a"));
    assert!(state.rung("a"));
    assert!(state.first_ring("b"));
}

#[test]
fn a_cached_travel_time_answers_without_the_network_and_expires() {
    let state = LeaveState::default();
    let cfg = TrafficConfig {
        api_key: "k".into(),
        origin: Some(Spot { name: "Casa".into(), detail: String::new(), lat: -23.55, lon: -46.63 }),
        ..Default::default()
    };
    state.etas.lock_safe().insert("Rua Exemplo, 120".into(), (1_000_000, 28));
    assert_eq!(state.minutes(&cfg, "Rua Exemplo, 120", 1_000_000 + ETA_TTL_MS - 1), Some(28));
    assert_eq!(state.minutes(&cfg, "https://meet.google.com/x", 1_000_000), None, "a link is not a place");
    let no_key = TrafficConfig { api_key: String::new(), ..cfg };
    assert_eq!(state.minutes(&no_key, "Rua Exemplo, 120", 1_000_000), None);
}

#[test]
fn prefs_default_to_off_with_ten_minutes_and_clamp_the_margin() {
    assert_eq!(LeavePrefs::default(), LeavePrefs { on: false, buffer_min: 10 });
    assert_eq!(LeavePrefs { on: true, buffer_min: 900 }.clean().buffer_min, MAX_BUFFER_MIN);
    let old: TrafficConfig = serde_json::from_str(r#"{"api_key":"k"}"#).unwrap();
    assert_eq!(old.leave, LeavePrefs::default(), "a file from before this feature still opens");
}
