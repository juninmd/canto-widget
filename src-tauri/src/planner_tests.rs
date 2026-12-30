use super::*;
use crate::model::{ExtendedRepeat, Repeat};

fn task(id: &str, day: &str) -> Task {
    Task { id: id.into(), title: id.into(), day: day.into(), created_at: 1, updated_at: 1, ..Default::default() }
}

#[test]
fn accepts_real_dates_and_rejects_malformed_or_impossible_ones() {
    for day in ["2026-09-09", "2024-02-29", "2026-12-31", "2026-01-01"] {
        assert!(parse_day(day).is_some(), "recusou {day}");
    }
    for day in [
        "",
        "2026-9-9",
        "2026-09-9",
        "26-09-09",
        "2026/09/09",
        "2026-13-01",
        "2026-00-10",
        "2026-02-30",
        "2025-02-29",
        "2026-04-31",
        "2026-09-09T00:00",
        "2026-+1-01",
        "2026-09-0a",
        " 2026-09-09",
    ] {
        assert!(parse_day(day).is_none(), "aceitou {day:?}");
    }
}

#[test]
fn range_lists_every_day_inclusive_and_rejects_reversed_or_over_31_days() {
    let days = range_days("2026-09-28", "2026-10-02").unwrap();
    assert_eq!(days, ["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02"]);
    let month = range_days("2026-01-01", "2026-01-31").unwrap();
    assert_eq!(month.len(), 31);
    assert_eq!(month[0], "2026-01-01");
    assert_eq!(month[30], "2026-01-31");

    let too_long = range_days("2026-01-01", "2026-02-01").unwrap_err();
    assert!(matches!(too_long, AppError::Config(ref m) if m.contains("31 dias")));
    let reversed = range_days("2026-02-02", "2026-02-01").unwrap_err();
    assert!(matches!(reversed, AppError::Config(ref m) if m.contains("intervalo")));
    assert!(matches!(range_days("2026-02-30", "2026-03-01"), Err(AppError::Config(_))));
    assert!(matches!(range_days("2026-01-01", "2026-1-02"), Err(AppError::Config(_))));
}

#[test]
fn range_groups_tasks_by_day_sorted_and_excludes_other_days() {
    let mut done_early = task("done", "2026-09-09");
    done_early.done = true;
    done_early.order = Some(0);
    let mut first = task("first", "2026-09-09");
    first.order = Some(2);
    let mut second = task("second", "2026-09-09");
    second.order = Some(1);
    let outside = task("outside", "2026-09-12");
    let data = vec![done_early, first, second, outside];

    let days: Vec<String> = range_days("2026-09-09", "2026-09-10").unwrap();
    let groups = group_tasks(&data, &days);
    assert_eq!(groups.len(), 2);
    assert_eq!(groups[0].day, "2026-09-09");
    assert_eq!(groups[0].tasks.iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["second", "first", "done"]);
    assert!(groups[1].tasks.is_empty());
    assert_eq!(groups[1].day, "2026-09-10");
}

#[test]
fn recurring_tasks_materialize_for_each_day_of_the_range() {
    let mut daily = task("base", "2026-09-09");
    daily.repeat = Some(Repeat::Daily);
    daily.series = Some("base".into());
    let mut data = VaultData { tasks: vec![daily], ..Default::default() };

    let (groups, created) = range_with_instances(&mut data, "2026-09-09", "2026-09-11", 100).unwrap();
    assert!(created);
    assert_eq!(groups.len(), 3);
    for group in &groups {
        assert_eq!(group.tasks.len(), 1, "dia {}", group.day);
        assert_eq!(group.tasks[0].title, "base");
        if group.day == "2026-09-09" {
            assert_eq!(group.tasks[0].id, "base");
        } else {
            assert_eq!(group.tasks[0].id, format!("base-{}", group.day));
        }
    }
    assert_eq!(data.tasks.len(), 3);

    let (_, again) = range_with_instances(&mut data, "2026-09-09", "2026-09-11", 200).unwrap();
    assert!(!again);
    assert_eq!(data.tasks.len(), 3);
}

#[test]
fn moving_a_plain_task_sets_the_new_day_appends_order_and_advances_version() {
    let mut a = task("a", "2026-09-09");
    a.updated_at = 50;
    let mut b = task("b", "2026-09-10");
    b.order = Some(4);
    b.created_at = 10;
    let mut c = task("c", "2026-09-10");
    c.order = Some(2);
    c.created_at = 20;
    let mut data = VaultData { tasks: vec![a, b, c], ..Default::default() };

    assert!(move_task(&mut data, "a", "2026-09-10", 60).unwrap());
    let moved = data.tasks.iter().find(|t| t.id == "a").unwrap();
    assert_eq!(moved.day, "2026-09-10");
    assert_eq!(moved.order, Some(5));
    assert_eq!(moved.updated_at, 60);

    // A clock behind the task's stamp still advances the version.
    move_task(&mut data, "a", "2026-09-11", 1).unwrap();
    let moved = data.tasks.iter().find(|t| t.id == "a").unwrap();
    assert_eq!(moved.day, "2026-09-11");
    assert_eq!(moved.order, Some(0));
    assert_eq!(moved.updated_at, 61);
}

#[test]
fn moving_to_the_same_day_is_a_no_op_and_invalid_or_missing_targets_fail() {
    let mut a = task("a", "2026-09-09");
    a.updated_at = 7;
    let mut data = VaultData { tasks: vec![a], ..Default::default() };
    assert!(!move_task(&mut data, "a", "2026-09-09", 100).unwrap());
    assert_eq!(data.tasks[0].updated_at, 7);
    assert_eq!(data.tasks[0].order, None);

    assert!(
        matches!(move_task(&mut data, "sumiu", "2026-09-10", 100), Err(AppError::Config(ref m)) if m.contains("não encontrada"))
    );
    assert!(
        matches!(move_task(&mut data, "a", "2026-02-30", 100), Err(AppError::Config(ref m)) if m.contains("YYYY-MM-DD"))
    );
}

#[test]
fn recurring_series_and_their_instances_cannot_be_moved() {
    let mut base = task("base", "2026-09-09");
    base.repeat = Some(Repeat::Daily);
    base.series = Some("base".into());
    let mut instance = task("base-2026-09-10", "2026-09-10");
    instance.series = Some("base".into());
    let mut monthly = task("monthly", "2026-09-09");
    monthly.extended_repeat = Some(ExtendedRepeat::Monthly { day: 9 });
    monthly.series = Some("monthly".into());
    let mut data = VaultData { tasks: vec![base, instance, monthly], ..Default::default() };

    for id in ["base", "base-2026-09-10", "monthly"] {
        let err = move_task(&mut data, id, "2026-09-11", 100).unwrap_err();
        assert!(matches!(err, AppError::Config(ref m) if m.contains("recorrente")), "{id}: {err:?}");
    }
    assert_eq!(data.tasks[0].day, "2026-09-09");
    assert_eq!(data.tasks[1].day, "2026-09-10");
    assert_eq!(data.tasks[2].day, "2026-09-09");
}

#[test]
fn a_stopped_series_is_movable_and_carried_but_a_live_template_still_protects_its_instances() {
    let mut orphan = task("orphan", "2026-09-09");
    orphan.series = Some("gone".into());
    let mut stopped = task("gone", "2026-09-08");
    stopped.repeat = Some(Repeat::Daily);
    stopped.series = Some("gone".into());
    stopped.until = Some("2026-09-09".into());
    let mut legacy = task("gone-2026-09-09", "2026-09-09");
    legacy.series = Some("gone".into());
    let mut data = VaultData { tasks: vec![orphan, stopped, legacy], ..Default::default() };

    assert!(move_task(&mut data, "orphan", "2026-09-10", 100).unwrap());
    assert!(move_task(&mut data, "gone-2026-09-09", "2026-09-10", 100).unwrap());
    assert_eq!(carry_over(&mut data, "2026-09-11", 200), 2);

    let mut base = task("live", "2026-09-09");
    base.repeat = Some(Repeat::Daily);
    base.series = Some("live".into());
    let mut instance = task("live-2026-09-10", "2026-09-10");
    instance.series = Some("live".into());
    let mut live = VaultData { tasks: vec![base, instance], ..Default::default() };
    assert!(move_task(&mut live, "live-2026-09-10", "2026-09-11", 100).is_err());
    assert_eq!(carry_over(&mut live, "2026-09-12", 200), 0);
    assert_eq!(live.tasks[1].day, "2026-09-10");
}
