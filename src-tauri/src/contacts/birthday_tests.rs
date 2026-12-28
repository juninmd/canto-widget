use super::*;

fn contact(name: &str, day: u8, month: u8, year: Option<u16>) -> Contact {
    Contact { name: name.into(), birthday: Some(Birthday { day, month, year }), ..Default::default() }
}

fn on(y: i32, m: u32, d: u32) -> NaiveDate {
    NaiveDate::from_ymd_opt(y, m, d).unwrap()
}

#[test]
fn the_day_and_the_eve_each_name_their_own_people() {
    let list = [contact("Ana Lima", 12, 10, Some(1996)), contact("Bia", 13, 10, None), contact("Caio", 14, 10, None)];
    let today = event(Moment::Today, on(2026, 10, 12), &list, false).unwrap();
    assert_eq!((today.id.as_str(), today.tag.as_str()), ("birthday:today:2026-10-12", "today"));
    assert_eq!((today.title.as_str(), today.description.as_str()), ("Aniversário hoje: Ana Lima", "faz 30 anos"));
    let eve = event(Moment::Eve, on(2026, 10, 12), &list, false).unwrap();
    assert_eq!((eve.id.as_str(), eve.tag.as_str()), ("birthday:eve:2026-10-13", "eve"));
    assert_eq!((eve.title.as_str(), eve.description.as_str()), ("Aniversário amanhã: Bia", ""));
    assert_eq!(event(Moment::Eve, on(2026, 10, 12), &list, true).unwrap().title, "Birthday tomorrow: Bia");
}

#[test]
fn a_day_without_birthdays_has_no_alert() {
    let list = [contact("Ana", 12, 10, None), Contact { name: "Sem data".into(), ..Default::default() }];
    assert!(event(Moment::Today, on(2026, 10, 13), &list, false).is_none());
    assert!(event(Moment::Eve, on(2026, 10, 12), &[], false).is_none());
}

#[test]
fn several_birthdays_become_one_alert_in_name_order() {
    let list =
        [contact("bruno", 12, 10, Some(2025)), contact("Ana", 12, 10, None), contact("Zeca", 12, 10, Some(1980))];
    let e = event(Moment::Today, on(2026, 10, 12), &list, false).unwrap();
    assert_eq!(e.title, "3 aniversários hoje");
    assert_eq!(e.description, "Ana\nbruno (faz 1 ano)\nZeca (faz 46 anos)");
    assert_eq!(e.people.iter().map(|p| p.age).collect::<Vec<_>>(), [None, Some(1), Some(46)]);
}

#[test]
fn a_crowd_is_counted_whole_but_listed_up_to_the_limit() {
    let list: Vec<Contact> = (0..30).map(|i| contact(&format!("P{i:02}"), 1, 1, None)).collect();
    let e = event(Moment::Today, on(2027, 1, 1), &list, false).unwrap();
    assert_eq!(e.title, "30 aniversários hoje");
    assert_eq!((e.people.len(), e.description.lines().count()), (MAX_PEOPLE, MAX_PEOPLE));
}

#[test]
fn a_leap_day_birthday_is_kept_on_the_28th_of_a_common_year() {
    let list = [contact("Léo", 29, 2, Some(2000))];
    assert!(event(Moment::Today, on(2027, 2, 28), &list, false).is_some());
    assert!(event(Moment::Eve, on(2027, 2, 27), &list, false).is_some());
    assert!(event(Moment::Today, on(2028, 2, 28), &list, false).is_none(), "2028 has its own 29th");
    assert!(event(Moment::Today, on(2028, 2, 29), &list, false).is_some());
}

#[test]
fn the_eve_of_new_year_counts_the_age_of_the_year_that_comes() {
    let e = event(Moment::Eve, on(2026, 12, 31), &[contact("Ana", 1, 1, Some(2000))], false).unwrap();
    assert_eq!((e.id.as_str(), e.people[0].age), ("birthday:eve:2027-01-01", Some(27)));
}

#[test]
fn an_impossible_year_gives_no_age() {
    for year in [2026, 2030, 1890] {
        let e = event(Moment::Today, on(2026, 10, 12), &[contact("Ana", 12, 10, Some(year))], false).unwrap();
        assert_eq!((e.people[0].age, e.description.as_str()), (None, ""), "{year}");
    }
}
