use super::*;

fn at(day: u32, h: u32, m: u32) -> NaiveDateTime {
    NaiveDate::from_ymd_opt(2026, 10, day).unwrap().and_hms_opt(h, m, 0).unwrap()
}

fn temp(name: &str) -> std::path::PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-birthday-{name}-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn the_day_is_due_from_the_morning_and_the_eve_from_the_end_of_the_day() {
    let (cfg, none) = (Config::default(), Rang::default());
    assert_eq!(due(at(12, 8, 59), &cfg, &none), []);
    assert_eq!(due(at(12, 9, 0), &cfg, &none), [Moment::Today]);
    assert_eq!(due(at(12, 17, 59), &cfg, &none), [Moment::Today]);
    assert_eq!(due(at(12, 18, 0), &cfg, &none), [Moment::Today, Moment::Eve], "opened late, both still count");
    assert_eq!(due(at(13, 0, 5), &cfg, &none), [], "past midnight it is another day");
}

#[test]
fn each_switch_only_silences_its_own_alert() {
    let none = Rang::default();
    let no_eve = Config { eve: false, ..Config::default() };
    let no_today = Config { today: false, ..Config::default() };
    assert_eq!(due(at(12, 20, 0), &no_eve, &none), [Moment::Today]);
    assert_eq!(due(at(12, 20, 0), &no_today, &none), [Moment::Eve]);
}

#[test]
fn a_settled_alert_stays_quiet_until_the_next_day_even_after_a_restart() {
    let dir = temp("restart");
    let alerts = BirthdayAlerts::load(&dir);
    alerts.settle(Moment::Today, at(12, 9, 0).date()).unwrap();
    assert_eq!(BirthdayAlerts::load(&dir).due(at(12, 18, 0)), [Moment::Eve]);
    assert_eq!(BirthdayAlerts::load(&dir).due(at(13, 9, 0)), [Moment::Today]);
    let _ = std::fs::remove_dir_all(dir);
}

#[test]
fn saving_the_choices_keeps_what_already_rang_and_refuses_an_hour_that_does_not_exist() {
    let dir = temp("choices");
    let alerts = BirthdayAlerts::load(&dir);
    alerts.settle(Moment::Today, at(12, 9, 0).date()).unwrap();
    let saved = alerts.set(Config { today_hour: 7, eve_hour: 99, ..Config::default() }).unwrap();
    assert_eq!((saved.today_hour, saved.eve_hour), (7, 23));
    let again = BirthdayAlerts::load(&dir);
    assert_eq!(again.saved.lock_safe().config, saved);
    assert_eq!(again.due(at(12, 9, 0)), [], "changing the hour does not ring twice");
    let _ = std::fs::remove_dir_all(dir);
}
