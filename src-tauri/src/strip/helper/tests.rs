use chrono::{DateTime, NaiveDateTime};

use super::config::{HelperConfig, Voice};
use super::rules::{close, free, picks, rain, Free, Stretch, LONG_MS};
use crate::calendar::AgendaItem;
use crate::model::{Priority, Task};
use crate::weather::{Condition, Hour};

const TODAY: &str = "2026-09-18";
const MIN: i64 = 60_000;

fn at(clock: &str) -> i64 {
    DateTime::parse_from_rfc3339(&format!("{TODAY}T{clock}:00Z")).unwrap().timestamp_millis()
}

/// The person's clock is UTC here; `rain` has its own case for another zone.
fn wall(ms: i64) -> NaiveDateTime {
    DateTime::from_timestamp_millis(ms).unwrap().naive_utc()
}

fn event(start: &str, end: &str) -> AgendaItem {
    let iso = |c: &str| format!("{TODAY}T{c}:00Z");
    AgendaItem { title: "Almoço".into(), start: iso(start), end: iso(end), ..Default::default() }
}

fn task(id: &str) -> Task {
    Task { id: id.into(), title: id.into(), day: TODAY.into(), ..Default::default() }
}

fn ids(tasks: &[Task], now: &str, until: Option<&str>) -> Vec<String> {
    let now = at(now);
    picks(tasks, TODAY, wall(now), now, Free { until: until.map(at) }).into_iter().map(|p| p.id).collect()
}

#[test]
fn a_meeting_under_way_or_about_to_start_leaves_no_time() {
    let day = [event("10:00", "11:00"), event("14:00", "15:00")];
    assert_eq!(free(&day, at("09:00")), Some(Free { until: Some(at("10:00")) }));
    assert_eq!(free(&day, at("09:56")), None, "four minutes start nothing");
    assert_eq!(free(&day, at("10:30")), None);
    assert_eq!(free(&day, at("11:00")), Some(Free { until: Some(at("14:00")) }));
    assert_eq!(free(&day, at("15:00")), Some(Free { until: None }));
    let ignored = [
        AgendaItem { response: "declined".into(), ..event("08:00", "18:00") },
        AgendaItem { all_day: true, start: TODAY.into(), end: TODAY.into(), ..Default::default() },
    ];
    assert_eq!(free(&ignored, at("09:00")), Some(Free { until: None }));
}

#[test]
fn a_suggestion_fits_the_time_left_and_the_urgent_comes_first() {
    let sized = |id: &str, min: u32| Task { estimate_min: Some(min), ..task(id) };
    let tasks = [
        Task { created_at: 1, ..sized("half", 30) },
        Task { created_at: 2, ..sized("long", 90) },
        Task { created_at: 3, priority: Some(Priority::High), ..sized("urgent", 20) },
        Task { created_at: 0, priority: Some(Priority::Low), ..task("someday") },
    ];
    assert_eq!(ids(&tasks, "09:00", Some("10:00")), ["urgent", "half", "someday"]);
    assert_eq!(ids(&tasks, "09:00", None), ["urgent", "half", "long"], "nothing ahead: everything fits");
    let begun = [Task { tracked_secs: 60 * 60, ..sized("long", 90) }];
    assert_eq!(ids(&begun, "09:00", Some("09:40")), ["long"], "only what is left has to fit");
}

#[test]
fn done_hidden_and_not_yet_due_tasks_are_never_suggested() {
    let old = |id: &str| Task { day: "2026-09-10".into(), ..task(id) };
    let tasks = [
        Task { done: true, ..task("done") },
        Task { paused: true, ..task("paused") },
        Task { reminder_time: Some("16:00".into()), ..task("later") },
        Task { day: "2026-09-19".into(), ..task("tomorrow") },
        Task { series: Some("s".into()), ..old("old-series") },
        old("forgotten"),
        Task { reminder_time: Some("08:30".into()), ..task("due") },
    ];
    assert_eq!(ids(&tasks, "09:00", None), ["due", "forgotten"]);
}

#[test]
fn a_pause_is_due_once_the_stretch_is_long_and_any_break_starts_over() {
    let run = |s: &mut Stretch, from: i64, to: i64, idle| {
        (from..=to).step_by(MIN as usize).map(|t| s.look(t, idle)).last().flatten()
    };
    let mut s = Stretch::default();
    let t0 = at("09:00");
    assert_eq!(run(&mut s, t0, t0 + LONG_MS - MIN, Some(3)), None);
    assert_eq!(s.look(t0 + LONG_MS, Some(120)), Some(t0), "reading for two minutes is not a pause");
    assert_eq!(s.look(t0 + LONG_MS + MIN, Some(300)), None);
    let t1 = t0 + LONG_MS + 2 * MIN;
    assert_eq!(s.look(t1, Some(0)), None);
    assert_eq!(run(&mut s, t1 + MIN, t1 + LONG_MS, Some(0)), Some(t1), "a new stretch, a new key");
    assert_eq!(s.look(t1 + LONG_MS + 20 * MIN, Some(0)), None, "the computer slept");
    let mut blind = Stretch::default();
    assert_eq!(run(&mut blind, t0, t0 + 2 * LONG_MS, None), None, "a system that can't tell never nags");
}

fn hours(wet: &[(u32, u8)]) -> Vec<Hour> {
    (0..24)
        .map(|h| Hour {
            at: format!("{TODAY}T{h:02}:00"),
            temp: 20.0,
            rain: wet.iter().find(|(w, _)| *w == h).map_or(10, |(_, c)| *c),
            condition: Condition::Rain,
            feels: 20.0,
            wind: 0.0,
            wind_dir: 0,
            precip: 0.0,
        })
        .collect()
}

#[test]
fn rain_is_told_only_when_it_catches_an_appointment_outside() {
    let lunch = AgendaItem { location: "Largo do Café".into(), ..event("12:15", "13:15") };
    let told = |e: &AgendaItem, wet: &[(u32, u8)], now: &str| rain(std::slice::from_ref(e), &hours(wet), at(now), wall);
    let tip = told(&lunch, &[(12, 80), (13, 60)], "10:40").unwrap();
    assert_eq!((tip.from.as_str(), tip.to.as_str(), tip.chance), ("12:00", "14:00", 80));
    assert!(told(&lunch, &[(11, 70)], "10:40").is_some(), "the way there counts");
    assert_eq!(told(&lunch, &[(9, 90), (15, 90)], "10:40"), None);
    assert_eq!(told(&lunch, &[(12, 49)], "10:40"), None);
    assert_eq!(told(&lunch, &[(12, 80)], "08:00"), None, "too early to say");
    assert_eq!(told(&lunch, &[(12, 80)], "12:20"), None, "already there");
    for inside in [
        AgendaItem { location: String::new(), ..lunch.clone() },
        AgendaItem { location: "https://zoom.us/j/1".into(), ..lunch.clone() },
        AgendaItem { meet: "https://meet.google.com/abc".into(), ..lunch.clone() },
    ] {
        assert_eq!(told(&inside, &[(12, 80)], "10:40"), None);
    }
    let raining = told(&lunch, &[(7, 90), (8, 90), (9, 90), (10, 90), (11, 90), (12, 90)], "10:40").unwrap();
    assert_eq!(raining.from, "10:00", "not from hours ago");
}

#[test]
fn the_rain_is_compared_on_the_persons_clock() {
    let lunch = AgendaItem { location: "Largo do Café".into(), ..event("15:15", "16:15") };
    let brasilia = |ms: i64| wall(ms) - chrono::Duration::hours(3);
    assert_eq!(rain(std::slice::from_ref(&lunch), &hours(&[(12, 80)]), at("14:00"), brasilia).unwrap().from, "12:00");
    assert_eq!(rain(&[lunch], &hours(&[(15, 80)]), at("14:00"), brasilia), None);
}

#[test]
fn the_day_is_summed_up_from_its_end_on_and_a_series_stays_on_its_day() {
    let tasks = [
        Task { done: true, ..task("a") },
        task("b"),
        Task { series: Some("s".into()), ..task("daily") },
        Task { day: "2026-09-17".into(), done: true, ..task("yesterday") },
    ];
    assert_eq!(close(&tasks, TODAY, 17, 18), None);
    let sum = close(&tasks, TODAY, 18, 18).unwrap();
    assert_eq!((sum.done, sum.open.iter().map(|t| t.id.as_str()).collect::<Vec<_>>()), (1, vec!["b"]));
    assert_eq!(close(&tasks, "2026-09-20", 20, 18), None, "an empty day has no goodbye");
}

#[test]
fn a_config_from_before_the_helper_gets_it_whole_and_a_name_is_never_blank() {
    let read = |json: &str| serde_json::from_str::<crate::strip::StripConfig>(json).unwrap().sanitized().helper;
    assert_eq!(read(r#"{"enabled":true}"#), HelperConfig::default());
    let own = read(r#"{"helper":{"name":"  Pio\n ","voice":"pose","rain":false,"day_end":99}}"#);
    assert_eq!((own.name.as_str(), own.voice, own.rain, own.pause, own.day_end), ("Pio", Voice::Pose, false, true, 23));
    assert_eq!(read(r#"{"helper":{"name":"   "}}"#).name, "Tori");
    assert_eq!(read(r#"{"helper":{"name":"abcdefghijklmnopqrstuvwxyz"}}"#).name.chars().count(), 16);
}
