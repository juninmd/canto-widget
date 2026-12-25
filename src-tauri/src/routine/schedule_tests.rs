use super::*;
use crate::routine::{instance_id, materialize};

const THU: &str = "2026-12-24";
const FRI: &str = "2026-12-25";
const SAT: &str = "2026-12-26";

/// A daily task whose next days the Planner has already created.
fn week() -> VaultData {
    let mut t = Task { id: "s1".into(), title: "Remédio".into(), day: THU.into(), ..Default::default() };
    set_schedule(&mut t, Some("08:30".into()), Some(Repeat::Daily), 1).unwrap();
    let mut d = VaultData { tasks: vec![t], ..Default::default() };
    [FRI, SAT].iter().for_each(|day| _ = materialize(&mut d, day, 2));
    d
}

fn days(d: &VaultData) -> Vec<(&str, Option<&str>)> {
    let mut all: Vec<_> = d.tasks.iter().map(|t| (t.day.as_str(), t.reminder_time.as_deref())).collect();
    all.sort();
    all
}

fn set(d: &mut VaultData, id: &str, today: &str, time: &str, repeat: Option<Repeat>) {
    reschedule(d, id, today, |t| set_schedule(t, Some(time.into()), repeat, 9)).unwrap();
}

#[test]
fn a_repeat_switched_off_ends_even_with_the_next_days_already_created() {
    let mut d = week();
    set(&mut d, "s1", THU, "08:30", None);
    assert_eq!(days(&d), [(THU, Some("08:30"))]);
    assert_eq!(materialize(&mut d, SAT, 10) + materialize(&mut d, "2026-12-27", 10), 0, "the series came back");
}

#[test]
fn a_new_time_reaches_the_next_days_and_a_day_already_started_keeps_its_own() {
    let mut d = week();
    d.tasks[2].done = true;
    set(&mut d, "s1", THU, "10:00", Some(Repeat::Daily));
    assert_eq!(days(&d), [(THU, Some("10:00")), (FRI, Some("10:00")), (SAT, Some("08:30"))]);
}

#[test]
fn other_days_replace_the_ones_that_no_longer_fit_and_changing_back_restores_them() {
    let mut d = week();
    set(&mut d, "s1", THU, "08:30", Some(Repeat::Weekly { weekday: 6 }));
    assert_eq!(days(&d), [(THU, Some("08:30")), (SAT, Some("08:30"))]);
    set(&mut d, "s1", THU, "08:30", Some(Repeat::Daily));
    assert_eq!(days(&d).len(), 3);
}

#[test]
fn changing_tomorrow_leaves_today_alone_and_a_day_gone_by_changes_only_itself() {
    let mut d = week();
    set(&mut d, &instance_id("s1", FRI), THU, "11:00", Some(Repeat::Daily));
    assert_eq!(days(&d), [(THU, Some("08:30")), (FRI, Some("11:00")), (SAT, Some("11:00"))]);
    set(&mut d, "s1", FRI, "07:00", None);
    assert_eq!(days(&d), [(THU, Some("07:00")), (FRI, Some("11:00")), (SAT, Some("11:00"))]);
}
