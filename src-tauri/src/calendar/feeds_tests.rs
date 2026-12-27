use super::*;

const URL: &str = "https://exemplo.com/privado/token-secreto/basic.ics";

fn open(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-ics-{name}-{}-{}", std::process::id(), now_ms()));
    let st = AppState::new(dir);
    st.create("senha-mestra").unwrap();
    st
}

fn parsed(name: &str, title: &str) -> ics::Parsed {
    let item = AgendaItem {
        id: "u@1".into(),
        title: title.into(),
        start: "2026-10-09T13:00:00Z".into(),
        end: "2026-10-09T14:00:00Z".into(),
        ..Default::default()
    };
    ics::Parsed { name: name.into(), items: vec![item] }
}

fn day(feeds: &Feeds) -> Vec<AgendaItem> {
    let t = |s: &str| DateTime::parse_from_rfc3339(s).unwrap().to_utc();
    feeds.between(t("2026-10-09T03:00:00Z"), t("2026-10-10T03:00:00Z"))
}

#[test]
fn only_https_and_webcal_addresses_are_followed() {
    assert_eq!(address(" webcal://exemplo.com/a.ics ").unwrap(), "https://exemplo.com/a.ics");
    assert_eq!(address("WEBCALS://exemplo.com/a.ics").unwrap(), "https://exemplo.com/a.ics");
    assert_eq!(address("https://exemplo.com/a.ics?k=1").unwrap(), "https://exemplo.com/a.ics?k=1");
    for bad in [
        "http://exemplo.com/a.ics",
        "file:///etc/passwd",
        "https://ana:senha@exemplo.com/a.ics",
        "a.ics",
        "",
        "webcal://",
    ] {
        assert!(address(bad).is_err(), "{bad}");
    }
}

#[test]
fn the_list_survives_a_restart_sealed_and_never_shows_the_address() {
    let st = open("restart");
    let feeds = Feeds::default();
    feeds.add(&st, "", URL.into(), parsed("Plantão", "Ana de plantão")).unwrap();
    assert!(!std::fs::read_to_string(path(&st.dir)).unwrap().contains("exemplo"));

    let again = Feeds::default();
    again.ensure_loaded(&st).unwrap();
    let view = serde_json::to_string(&again.views()).unwrap();
    assert!(view.contains("Plantão") && view.contains("exemplo.com") && !view.contains("token-secreto"), "{view}");
    assert_eq!(again.due(now_ms()).len(), 1, "the events are not kept on disk, so they are read again");
}

#[test]
fn a_calendar_shown_adds_its_events_and_hidden_or_removed_takes_them_away() {
    let st = open("show");
    let feeds = Feeds::default();
    feeds.add(&st, "Time", URL.into(), parsed("x", "Plantão")).unwrap();
    let id = feeds.views()[0].id.clone();
    let items = day(&feeds);
    assert_eq!((items[0].calendar.as_str(), items[0].id.as_str()), ("Time", format!("ics:{id}:u@1").as_str()));
    feeds.show(&st, &id, false).unwrap();
    assert!(day(&feeds).is_empty() && !feeds.any_on() && feeds.due(i64::MAX).is_empty());
    feeds.show(&st, &id, true).unwrap();
    assert_eq!(day(&feeds).len(), 1);
    feeds.remove(&st, &id).unwrap();
    assert!(day(&feeds).is_empty() && feeds.views().is_empty());
    feeds.store(&id, Ok(parsed("x", "tarde")), 1);
    assert!(day(&feeds).is_empty(), "a reading that was under way brings nothing back");
}

#[test]
fn a_failed_reading_keeps_the_last_events_says_why_and_is_tried_sooner() {
    let st = open("fail");
    let feeds = Feeds::default();
    feeds.add(&st, "", URL.into(), parsed("Time", "Plantão")).unwrap();
    let id = feeds.views()[0].id.clone();
    feeds.store(&id, Ok(parsed("", "Plantão")), 1_000);
    assert!(feeds.due(1_000 + RETRY_MS).is_empty());
    assert_eq!(feeds.due(1_000 + REFRESH_MS).len(), 1);
    feeds.store(&id, Err(AppError::Config("fora do ar".into())), 2_000);
    assert_eq!(day(&feeds).len(), 1);
    assert_eq!((feeds.views()[0].error.as_str(), feeds.views()[0].read_at), ("fora do ar", 1_000));
    assert_eq!(feeds.due(2_000 + RETRY_MS).len(), 1);
}

#[test]
fn the_same_address_twice_and_an_eleventh_calendar_are_refused() {
    let st = open("limits");
    let feeds = Feeds::default();
    for n in 0..MAX_FEEDS {
        feeds.add(&st, "", format!("https://exemplo.com/{n}.ics"), parsed("", "x")).unwrap();
        assert!(feeds.room_for(&format!("https://exemplo.com/{n}.ics")).is_err());
    }
    assert!(feeds.add(&st, "", URL.into(), parsed("", "x")).is_err());
    assert_eq!(feeds.views().len(), MAX_FEEDS);
}

#[test]
fn a_new_master_password_still_opens_the_list() {
    let st = open("password");
    let feeds = Feeds::default();
    feeds.add(&st, "Time", URL.into(), parsed("", "x")).unwrap();
    st.change_password("senha-mestra", "outra-senha-mestra").unwrap();
    let again = Feeds::default();
    again.ensure_loaded(&st).unwrap();
    assert_eq!(again.views()[0].name, "Time");
}
