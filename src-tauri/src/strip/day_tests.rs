use super::snapshot::{agenda, reads};
use super::*;
use crate::calendar::AgendaItem;

const NOW: i64 = 1_789_700_400_000; // 2026-09-18T03:00:00Z

fn event(title: &str, start: &str, end: &str) -> AgendaItem {
    AgendaItem { title: title.into(), start: start.into(), end: end.into(), ..Default::default() }
}

#[test]
fn the_day_keeps_what_is_under_way_and_drops_what_ended_or_lasts_all_day() {
    let items = [
        event("ended", "2026-09-18T02:00:00Z", "2026-09-18T03:00:00Z"),
        event("under way", "2026-09-18T02:30:00Z", "2026-09-18T03:30:00Z"),
        AgendaItem { all_day: true, ..event("holiday", "2026-09-18", "2026-09-19") },
        AgendaItem { location: "Sala Orion".into(), ..event("later", "2026-09-18T05:00:00Z", "2026-09-18T06:00:00Z") },
    ];
    let day = agenda(&items, NOW);
    assert_eq!(day.iter().map(|e| e.title.as_str()).collect::<Vec<_>>(), ["under way", "later"]);
    assert_eq!(day[1].place, "Sala Orion");
    assert_eq!(day[0].start_ms, NOW - 30 * 60_000);
}

#[test]
fn a_link_as_the_location_is_left_out_and_a_full_agenda_is_cut() {
    let linked = AgendaItem {
        location: "https://example.com/call".into(),
        ..event("a", "2026-09-18T05:00:00Z", "2026-09-18T06:00:00Z")
    };
    let day = agenda(&vec![linked; 9], NOW);
    assert_eq!(day.len(), 4);
    assert_eq!(day[0].place, "");
}

#[test]
fn one_thing_at_a_time_reads_the_day_but_never_pays_for_a_probe_nobody_chose() {
    let mut cfg = StripConfig { items: vec!["clock".into()], ..Default::default() };
    assert_eq!(cfg.mode, Mode::One, "a file from before the option gets the new pill");
    assert!(reads(&cfg, "event") && reads(&cfg, "tasks") && reads(&cfg, "reviews"));
    assert!(!reads(&cfg, "cpu") && !reads(&cfg, "market"));
    cfg.mode = Mode::All;
    assert!(!reads(&cfg, "event"), "the row shows only what was chosen, so only that is read");
}

#[test]
fn the_row_of_items_can_be_kept() {
    let cfg: StripConfig = serde_json::from_str(r#"{"mode":"all"}"#).unwrap();
    assert_eq!(cfg.mode, Mode::All);
    assert!(serde_json::to_string(&cfg).unwrap().contains(r#""mode":"all""#));
}

#[test]
fn only_a_pill_that_is_on_takes_the_alerts_from_the_pop_up() {
    let cfg = |enabled, alerts| StripConfig { enabled, alerts, ..StripConfig::default() };
    assert!(takes_alerts(&cfg(true, true)));
    assert!(!takes_alerts(&cfg(false, true)), "with the pill off the alert would ring nowhere");
    assert!(!takes_alerts(&cfg(true, false)));
    let old: StripConfig = serde_json::from_str("{\"enabled\":true}").unwrap();
    assert!(!old.alerts, "a file from an older version keeps the pop-up");
}
