use super::*;
use crate::health::Target;

fn ep(id: &str, every: u64) -> Endpoint {
    Endpoint {
        id: id.into(),
        name: "API".into(),
        target: Target::Tcp { host: "db.interno".into(), port: 5432 },
        every_secs: every,
        limit_ms: 500,
        alert_down: true,
        alert_slow: true,
        alert_cert: true,
    }
}

fn state_with(endpoints: Vec<Endpoint>) -> HealthState {
    let s = HealthState::default();
    s.0.lock().unwrap().endpoints = endpoints;
    s
}

fn reading(at: i64, ms: Option<u32>) -> Sample {
    Sample { at, ms, err: ms.is_none().then(|| "conexão recusada".to_string()), cert_days: None }
}

#[test]
fn a_new_endpoint_is_due_at_once_then_only_after_its_interval() {
    let s = state_with(vec![ep("a", 60)]);
    assert_eq!(s.due(1_000).len(), 1);
    assert!(s.due(1_001).is_empty(), "a probe is already running");
    s.record(&ep("a", 60), reading(1_000, Some(10)));
    assert!(s.due(60_999).is_empty());
    assert_eq!(s.due(61_000).len(), 1);
    s.record(&ep("a", 60), reading(61_000, Some(10)));
    assert_eq!(s.due(5_000).len(), 1, "clock jump backward must not stall probes");
}

#[test]
fn a_probe_that_panics_frees_its_slot_for_the_next_tick() {
    let s = state_with(vec![ep("a", 60)]);
    let due = s.due(1_000).remove(0);
    let crashed = std::panic::catch_unwind(std::panic::AssertUnwindSafe(|| {
        s.probe_once(&due, || panic!("sonda quebrou"));
    }));
    assert!(crashed.is_err());
    assert_eq!(s.due(1_001).len(), 1, "the endpoint must be probed again");
}

#[test]
fn two_failures_surface_one_alert_and_the_view_shows_the_state() {
    let e = ep("a", 30);
    let s = state_with(vec![e.clone()]);
    assert!(s.record(&e, reading(0, None)).is_empty());
    let alerts = s.record(&e, reading(30_000, None));
    assert_eq!(alerts.len(), 1);
    let views = s.views();
    assert_eq!((views[0].health, views[0].samples.len()), (Health::Down, 2));
}

#[test]
fn a_reading_for_a_removed_endpoint_is_dropped() {
    let e = ep("gone", 30);
    let s = state_with(vec![]);
    assert!(s.record(&e, reading(0, None)).is_empty());
    assert!(s.views().is_empty());
}

#[test]
fn the_alert_is_a_status_alert_naming_the_endpoint_and_the_cause() {
    let e = ep("a", 60);
    let down = alert_event(&e, &Alert { kind: AlertKind::Down, reason: "conexão recusada".into() });
    assert_eq!((down.id.as_str(), down.title.as_str(), down.tag.as_str()), ("status:health-a", "API", "major"));
    assert_eq!(down.description, "fora do ar: conexão recusada");
    assert_eq!(crate::notification::content(&down).0, "Serviço com problema");
    let slow = alert_event(&e, &Alert { kind: AlertKind::Slow, reason: "900 ms > 500 ms".into() });
    assert_eq!((slow.tag.as_str(), slow.description.as_str()), ("minor", "latência alta: 900 ms > 500 ms"));
    let cert = |d: &str| alert_event(&e, &Alert { kind: AlertKind::Cert, reason: d.into() }).description;
    assert_eq!(cert("5"), "certificado vence em 5 dias");
    assert_eq!(cert("-1"), "certificado expirado");
}

#[test]
fn a_reading_taken_for_the_old_target_is_dropped_after_the_edit() {
    let dir =
        std::env::temp_dir().join(format!("canto-health-stale-{}-{}", std::process::id(), crate::model::now_ms()));
    let st = AppState::new(dir.clone());
    st.create("senha-mestra-123").unwrap();
    let s = HealthState::default();
    s.save(&st, ep("", 30)).unwrap();
    let id = s.views()[0].endpoint.id.clone();
    // A probe of the old target is in flight when the user points the endpoint elsewhere.
    let snapshot = s.due(1_000).remove(0);
    let mut edited = ep(&id, 30);
    edited.target = Target::Tcp { host: "outro.interno".into(), port: 5432 };
    s.save(&st, edited.clone()).unwrap();

    assert!(s.record(&snapshot, reading(1_000, None)).is_empty(), "a stale reading raises no alert");
    assert!(s.views()[0].samples.is_empty(), "a stale reading must not enter the new target's history");
    // The guard must not swallow readings for the current target.
    s.record(&edited, reading(2_000, Some(10)));
    assert_eq!(s.views()[0].samples.len(), 1);
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn the_health_watcher_stays_idle_locked_or_without_endpoints() {
    assert!(!watch_active(false, 0));
    assert!(!watch_active(false, 3), "a locked vault must not probe sealed endpoints");
    assert!(!watch_active(true, 0), "an empty list must not wake every five seconds");
    assert!(watch_active(true, 1));
    let state = HealthState::default();
    assert!(!state.has_endpoints());
    let dir = std::env::temp_dir().join(format!("canto-health-idle-{}-{}", std::process::id(), crate::model::now_ms()));
    let st = AppState::new(dir.clone());
    st.create("senha-mestra-123").unwrap();
    state.save(&st, ep("", 30)).unwrap();
    assert!(state.has_endpoints());
    let _ = std::fs::remove_dir_all(&dir);
}
