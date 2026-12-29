use super::*;

fn window() -> (DateTime<Utc>, DateTime<Utc>) {
    (Utc.with_ymd_and_hms(2026, 10, 1, 0, 0, 0).unwrap(), Utc.with_ymd_and_hms(2026, 11, 1, 0, 0, 0).unwrap())
}

fn calendar(body: &str) -> Parsed {
    let text = format!("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nX-WR-CALNAME:Plantão do time\r\n{body}END:VCALENDAR\r\n");
    parse(&text, window().0, window().1).expect("a calendar")
}

fn event(body: &str) -> String {
    format!("BEGIN:VEVENT\r\n{body}END:VEVENT\r\n")
}

fn utc(when: &str) -> String {
    DateTime::parse_from_rfc3339(when).unwrap().to_utc().format("%d %H:%M").to_string()
}

fn starts(p: &Parsed) -> Vec<String> {
    p.items.iter().map(|i| utc(&i.start)).collect()
}

#[test]
fn a_meeting_comes_with_its_place_and_its_meet_link() {
    let p = calendar(&event(
        "UID:a\r\nDTSTART:20261009T130000Z\r\nDTEND:20261009T140000Z\r\nSUMMARY:Planejamento\\, parte 2\r\nLOCATION:Sala Orion\r\nDESCRIPTION:Entre por https://meet.google.com/abc-defg-hij\\nAté já\r\n",
    ));
    assert_eq!(p.name, "Plantão do time");
    let e = &p.items[0];
    assert_eq!((e.title.as_str(), e.location.as_str()), ("Planejamento, parte 2", "Sala Orion"));
    assert_eq!(e.meet, "https://meet.google.com/abc-defg-hij");
    assert_eq!((utc(&e.start), utc(&e.end)), ("09 13:00".into(), "09 14:00".into()));
    assert!(e.response.is_empty(), "nothing to answer: the address is read only");
}

#[test]
fn a_whole_day_keeps_its_date_whatever_the_zone_and_lasts_at_least_that_day() {
    let p = calendar(&event("UID:f\r\nDTSTART;VALUE=DATE:20261012\r\nSUMMARY:Feriado\r\n"));
    let e = &p.items[0];
    assert!(e.all_day);
    assert_eq!((e.start.as_str(), e.end.as_str()), ("2026-10-12", "2026-10-13"));
}

#[test]
fn a_weekly_rule_from_years_ago_reaches_this_month_minus_the_days_taken_out() {
    let p = calendar(&event(
        "UID:w\r\nDTSTART;TZID=America/Sao_Paulo:20190107T090000\r\nDTEND;TZID=America/Sao_Paulo:20190107T093000\r\nRRULE:FREQ=WEEKLY;BYDAY=MO\r\nEXDATE;TZID=America/Sao_Paulo:20261012T090000\r\nSUMMARY:Semanal\r\n",
    ));
    assert_eq!(starts(&p), ["05 12:00", "19 12:00", "26 12:00"]);
}

#[test]
fn a_day_moved_on_its_own_replaces_the_original_even_with_a_newer_sequence() {
    let rule = event("UID:m\r\nSEQUENCE:0\r\nDTSTART:20261006T120000Z\r\nDTEND:20261006T123000Z\r\nRRULE:FREQ=WEEKLY;COUNT=3\r\nSUMMARY:Daily\r\n");
    let moved = event("UID:m\r\nSEQUENCE:2\r\nRECURRENCE-ID:20261013T120000Z\r\nDTSTART:20261014T150000Z\r\nDTEND:20261014T153000Z\r\nSUMMARY:Daily (mudou)\r\n");
    let gone = event("UID:m\r\nSEQUENCE:1\r\nRECURRENCE-ID:20261020T120000Z\r\nDTSTART:20261020T120000Z\r\nSTATUS:CANCELLED\r\nSUMMARY:Daily\r\n");
    let p = calendar(&format!("{rule}{moved}{gone}"));
    assert_eq!(starts(&p), ["06 12:00", "14 15:00"]);
    assert_eq!(p.items[1].title, "Daily (mudou)");
}

#[test]
fn an_outlook_zone_name_is_understood() {
    let p = calendar(&event(
        "UID:o\r\nDTSTART;TZID=\"E. South America Standard Time\":20261009T100000\r\nDTEND;TZID=\"E. South America Standard Time\":20261009T110000\r\nSUMMARY:Alinhamento\r\n",
    ));
    assert_eq!(starts(&p), ["09 13:00"]);
}

#[test]
fn rules_with_no_end_do_not_take_the_place_of_other_events() {
    let many: String = (0..30)
        .map(|n| {
            event(&format!("UID:r{n}\r\nDTSTART:20000101T0{}0000Z\r\nRRULE:FREQ=SECONDLY\r\nSUMMARY:x\r\n", n % 10))
        })
        .collect();
    let p = calendar(&format!("{many}{}", event("UID:z\r\nDTSTART:20261009T130000Z\r\nSUMMARY:Real\r\n")));
    assert_eq!(p.items.iter().map(|i| i.title.as_str()).collect::<Vec<_>>(), ["Real"]);
}

#[test]
fn what_is_outside_the_window_stays_out_and_each_repetition_has_its_own_id() {
    let p = calendar(&event(
        "UID:d\r\nDTSTART:20260928T120000Z\r\nDURATION:PT30M\r\nRRULE:FREQ=DAILY;COUNT=5\r\nSUMMARY:Curso\r\n",
    ));
    assert_eq!(starts(&p), ["01 12:00", "02 12:00"]);
    assert_ne!(p.items[0].id, p.items[1].id);
}

#[test]
fn a_page_or_an_empty_answer_is_not_a_calendar() {
    let (from, to) = window();
    for text in ["", "<!doctype html><p>Entre na sua conta</p>", "BEGIN:VCARD\r\nEND:VCARD\r\n"] {
        assert!(parse(text, from, to).is_none(), "{text}");
    }
    assert!(calendar("").items.is_empty(), "a calendar with nothing in it is still one");
}

#[test]
fn a_rule_that_starts_in_utc_repeats_in_utc_whatever_this_computer_uses() {
    // The hours themselves only go wrong on a computer away from UTC, and the CI runs on UTC.
    let zone = |start: &str| {
        let text = format!(
            "BEGIN:VCALENDAR\r\n{}END:VCALENDAR\r\n",
            event(&format!("UID:u\r\n{start}\r\nRRULE:FREQ=DAILY\r\n"))
        );
        let Entry::ICalendar(cal) = Parser::new(&text).entry() else { panic!("a calendar") };
        let events: Vec<_> = cal.components.into_iter().filter(|c| c.uid().is_some()).collect();
        zone_of(&events)
    };
    assert_eq!(zone("DTSTART:20261006T120000Z"), Tz::UTC);
    assert!(zone("DTSTART:20261006T120000").is_floating(), "no zone at all means wherever you are");
}
