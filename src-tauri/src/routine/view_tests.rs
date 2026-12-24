use super::*;
use crate::routine::draft::{Draft, Step};
use crate::routine::edit::{create, end, pause, save};
use crate::routine::materialize;

fn day(n: u32) -> String {
    format!("2026-12-{n:02}")
}

/// A daily routine with two steps, opened every day from the 14th to the 24th.
fn lived() -> (VaultData, String) {
    let mut d = VaultData::default();
    let steps = ["Água", "Agenda"].map(|s| Step { title: s.into(), ..Default::default() }).to_vec();
    let draft = Draft {
        title: "Começar o dia".into(),
        time: Some("08:30".into()),
        repeat: Some(Repeat::Daily),
        extended_repeat: None,
        steps,
    };
    create(&mut d, "r1", &draft, &day(14), 1).unwrap();
    (15..=24).for_each(|n| _ = materialize(&mut d, &day(n), 1));
    let series = d.tasks[0].series.clone().unwrap();
    (d, series)
}

fn finish(d: &mut VaultData, days: impl IntoIterator<Item = u32>) {
    for n in days {
        d.tasks.iter_mut().find(|t| t.day == day(n)).unwrap().done = true;
    }
}

fn state(v: &RoutineView, n: u32) -> DayState {
    v.history.iter().find(|h| h.day == day(n)).unwrap().state
}

#[test]
fn the_streak_counts_done_days_and_an_open_today_does_not_break_it() {
    let (mut d, _) = lived();
    finish(&mut d, [14, 15, 16, 17, 20, 21, 22, 23]);
    let v = &list(&d, &day(24))[0];
    assert_eq!((v.streak, v.best), (4, 4));
    assert_eq!(
        (state(v, 24), state(v, 23), state(v, 19), state(v, 13)),
        (DayState::Open, DayState::Done, DayState::Missed, DayState::Off)
    );
    assert_eq!((v.history.len(), v.history[27].day.as_str()), (SHOWN_DAYS, "2026-12-24"));
    assert_eq!(v.next_day.as_deref(), Some("2026-12-25"));
}

#[test]
fn every_step_checked_is_a_done_day_and_only_some_is_partial() {
    let (mut d, _) = lived();
    for t in d.tasks.iter_mut().filter(|t| t.day == day(22)) {
        t.subtasks.iter_mut().for_each(|s| s.done = true);
    }
    d.tasks.iter_mut().find(|t| t.day == day(23)).unwrap().subtasks[0].done = true;
    let v = &list(&d, &day(24))[0];
    assert_eq!((state(v, 22), state(v, 23), v.streak), (DayState::Done, DayState::Partial, 0));
}

#[test]
fn a_day_the_app_stayed_closed_is_a_miss_and_a_deleted_day_is_not() {
    let (mut d, _) = lived();
    finish(&mut d, [21, 22, 23]);
    let gone = d.tasks.iter().find(|t| t.day == day(22)).unwrap().id.clone();
    d.tombstone(&gone, 9);
    d.tasks.retain(|t| t.day != day(20));
    let v = &list(&d, &day(24))[0];
    assert_eq!((state(v, 22), state(v, 20), v.streak), (DayState::Off, DayState::Missed, 2));
}

#[test]
fn a_pause_keeps_the_streak_and_its_days_are_not_misses() {
    let (mut d, series) = lived();
    finish(&mut d, 14..=23);
    pause(&mut d, &series, true, &day(24), 5).unwrap();
    let v = &list(&d, &day(26))[0];
    assert!(v.paused && v.today.is_none());
    pause(&mut d, &series, false, &day(28), 6).unwrap();
    let v = &list(&d, &day(28))[0];
    assert_eq!((state(v, 24), state(v, 26), state(v, 28)), (DayState::Off, DayState::Off, DayState::Open));
    assert_eq!((v.streak, v.paused, v.today.is_some()), (10, false, true));
}

#[test]
fn a_repeating_task_made_in_tarefas_is_a_routine_and_one_that_ended_is_not() {
    let (mut d, series) = lived();
    let mut t = Task { id: "t1".into(), title: "Daily".into(), day: day(23), ..Default::default() };
    crate::routine::set_schedule(&mut t, Some("09:30".into()), Some(Repeat::Weekdays), 1).unwrap();
    d.tasks.push(t);
    materialize(&mut d, &day(24), 2);
    d.tasks.push(Task { id: "solta".into(), title: "Comprar pão".into(), day: day(24), ..Default::default() });
    let names = |d: &VaultData| list(d, &day(24)).iter().map(|r| r.title.clone()).collect::<Vec<_>>();
    assert_eq!(names(&d), ["Começar o dia", "Daily"]);
    finish(&mut d, [24]);
    assert_eq!(names(&d), ["Daily", "Começar o dia"], "what is left for today comes first");
    end(&mut d, &series, &day(24), 3).unwrap();
    assert_eq!(names(&d), ["Daily"]);
}

#[test]
fn a_new_rule_does_not_rewrite_the_days_already_lived() {
    let mut d = VaultData::default();
    let draft = |repeat| Draft { title: "Revisão".into(), repeat: Some(repeat), ..Default::default() };
    create(&mut d, "r1", &draft(Repeat::Weekly { weekday: 5 }), &day(4), 1).unwrap();
    [11, 18].iter().for_each(|n| _ = materialize(&mut d, &day(*n), 1));
    finish(&mut d, [4, 11, 18]);
    save(&mut d, "r1", &draft(Repeat::Daily), &day(24), 2).unwrap();
    let v = &list(&d, &day(24))[0];
    assert_eq!((v.streak, state(v, 19), state(v, 23), state(v, 24)), (3, DayState::Off, DayState::Off, DayState::Open));
    assert_eq!(materialize(&mut d, &day(20), 3), 0, "the planner must not create tasks in days gone by");
}

#[test]
fn a_pause_does_not_forgive_the_day_missed_before_it() {
    let (mut d, series) = lived();
    finish(&mut d, 14..=22);
    pause(&mut d, &series, true, &day(24), 5).unwrap();
    pause(&mut d, &series, false, &day(24), 6).unwrap();
    let v = &list(&d, &day(24))[0];
    assert_eq!((state(v, 23), v.streak, v.best), (DayState::Missed, 0, 9));
}

#[test]
fn a_pause_on_a_day_off_still_pauses() {
    let mut d = VaultData::default();
    let draft = Draft { title: "Revisão".into(), repeat: Some(Repeat::Weekly { weekday: 5 }), ..Default::default() };
    create(&mut d, "r1", &draft, &day(18), 1).unwrap();
    pause(&mut d, "r1", true, &day(23), 2).unwrap();
    assert!(list(&d, &day(23))[0].paused && list(&d, &day(30))[0].paused);
    pause(&mut d, "r1", false, &day(30), 3).unwrap();
    let v = &list(&d, &day(30))[0];
    assert_eq!((v.paused, v.next_day.as_deref()), (false, Some("2027-01-01")));
}
