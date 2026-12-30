use super::*;
use crate::model::{ExtendedRepeat, Repeat};
use crate::routine::draft::MAX_STEPS;
use crate::routine::materialize;

const WED: &str = "2026-12-23";
const THU: &str = "2026-12-24";
const FRI: &str = "2026-12-25";
const SAT: &str = "2026-12-26";

fn draft(title: &str, repeat: Repeat, steps: &[&str]) -> Draft {
    Draft {
        title: title.into(),
        time: Some("08:30".into()),
        repeat: Some(repeat),
        extended_repeat: None,
        steps: steps.iter().map(|s| Step { title: (*s).into(), ..Default::default() }).collect(),
    }
}

fn routine(repeat: Repeat, today: &str) -> (VaultData, String) {
    let mut d = VaultData::default();
    create(&mut d, "r1", &draft("Começar o dia", repeat, &["Água", "Agenda"]), today, 10).unwrap();
    let series = d.tasks[0].series.clone().unwrap();
    (d, series)
}

fn on<'a>(d: &'a VaultData, day: &str) -> Vec<&'a Task> {
    d.tasks.iter().filter(|t| t.day == day && !t.hidden()).collect()
}

fn titles(t: &Task) -> Vec<&str> {
    t.subtasks.iter().map(|s| s.title.as_str()).collect()
}

#[test]
fn a_new_routine_starts_on_its_first_day_not_on_a_day_it_skips() {
    let (d, _) = routine(Repeat::Weekly { weekday: 5 }, THU);
    assert_eq!(d.tasks.len(), 1);
    assert_eq!(d.tasks[0].day, FRI);
    let (d, _) = routine(Repeat::Daily, THU);
    assert_eq!(d.tasks[0].day, THU);
    assert_eq!(d.tasks[0].reminder_time.as_deref(), Some("08:30"));
}

#[test]
fn a_draft_without_name_rule_or_step_text_is_refused_and_changes_nothing() {
    let ok = draft("Começar o dia", Repeat::Daily, &["Água"]);
    let bad = [
        Draft { title: "  ".into(), ..ok.clone() },
        Draft { repeat: None, ..ok.clone() },
        Draft { extended_repeat: Some(ExtendedRepeat::Monthly { day: 3 }), ..ok.clone() },
        Draft { extended_repeat: Some(ExtendedRepeat::SpecificDays { days: vec![] }), repeat: None, ..ok.clone() },
        Draft { time: Some("8h30".into()), ..ok.clone() },
        Draft { steps: vec![Step { title: " ".into(), ..Default::default() }], ..ok.clone() },
        Draft { steps: vec![Step { title: "x".into(), ..Default::default() }; MAX_STEPS + 1], ..ok.clone() },
    ];
    for b in bad {
        let mut d = VaultData::default();
        assert!(create(&mut d, "r1", &b, THU, 1).is_err(), "accepted {:?} / {:?}", b.title, b.time);
        assert!(d.tasks.is_empty());
    }
}

#[test]
fn an_edit_reaches_today_and_every_day_after_but_not_the_past() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    materialize(&mut d, FRI, 20); // the planner opens the whole week ahead
    let water = d.tasks[0].subtasks[0].id.clone();
    let today = on(&d, THU)[0].id.clone();
    check(&mut d, &today, Some(&water), true, 30).unwrap();

    let mut new = draft("Bom dia", Repeat::Daily, &["Beber água", "Alongar"]);
    new.steps[0].id = Some(water);
    save(&mut d, &series, &new, THU, 40).unwrap();

    assert_eq!((on(&d, WED)[0].title.as_str(), titles(on(&d, WED)[0])), ("Começar o dia", vec!["Água", "Agenda"]));
    for day in [THU, FRI] {
        assert_eq!((on(&d, day)[0].title.as_str(), titles(on(&d, day)[0])), ("Bom dia", vec!["Beber água", "Alongar"]));
    }
    assert!(on(&d, THU)[0].subtasks[0].done, "the edit lost a step already checked today");
    assert_eq!(on(&d, THU)[0].subtasks[1].id, on(&d, FRI)[0].subtasks[1].id, "a new step has one id on every day");
    materialize(&mut d, SAT, 50);
    assert_eq!(on(&d, SAT)[0].title, "Bom dia");
}

#[test]
fn moving_a_daily_routine_to_fridays_takes_it_out_of_today_and_tomorrow_stays_empty() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    save(&mut d, &series, &draft("Revisão", Repeat::Weekly { weekday: 6 }, &[]), THU, 40).unwrap();
    assert!(on(&d, THU).is_empty());
    materialize(&mut d, THU, 50);
    materialize(&mut d, FRI, 50);
    assert!(on(&d, THU).is_empty() && on(&d, FRI).is_empty(), "the old rule came back from the past instance");
    assert_eq!(on(&d, SAT)[0].title, "Revisão");
}

#[test]
fn making_a_friday_routine_daily_brings_todays_copy_with_the_new_steps() {
    let (mut d, series) = routine(Repeat::Weekly { weekday: 3 }, WED);
    save(&mut d, &series, &draft("Todo dia", Repeat::Daily, &["Novo"]), THU, 40).unwrap();
    materialize(&mut d, THU, 50);
    assert_eq!((on(&d, THU).len(), titles(on(&d, THU)[0])), (1, vec!["Novo"]));
}

#[test]
fn the_last_step_closes_the_routine_and_unchecking_one_reopens_it() {
    let (mut d, _) = routine(Repeat::Daily, THU);
    let (id, steps) = (d.tasks[0].id.clone(), d.tasks[0].subtasks.clone());
    check(&mut d, &id, Some(&steps[0].id), true, 20).unwrap();
    assert!(!d.tasks[0].done);
    check(&mut d, &id, Some(&steps[1].id), true, 20).unwrap();
    assert!(d.tasks[0].done);
    check(&mut d, &id, Some(&steps[1].id), false, 20).unwrap();
    assert!(!d.tasks[0].done);
    check(&mut d, &id, None, true, 20).unwrap();
    assert!(d.tasks[0].done && !d.tasks[0].subtasks[1].done, "closing early must not claim a skipped step");
    check(&mut d, &id, None, false, 20).unwrap();
    assert!(!d.tasks[0].done && d.tasks[0].subtasks.iter().all(|s| !s.done));
    assert!(check(&mut d, "sumiu", None, true, 20).is_err() && check(&mut d, &id, Some("x"), true, 20).is_err());
}

#[test]
fn a_paused_routine_leaves_the_lists_creates_nothing_and_comes_back_as_it_was() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    pause(&mut d, &series, true, THU, 30).unwrap();
    assert!(on(&d, THU).is_empty());
    assert_eq!(materialize(&mut d, FRI, 40), 0);
    pause(&mut d, &series, false, SAT, 50).unwrap();
    assert_eq!((on(&d, SAT)[0].title.as_str(), on(&d, SAT)[0].done), ("Começar o dia", false));
    assert_eq!(materialize(&mut d, "2026-12-27", 60), 1);
}

#[test]
fn ending_clears_what_was_ahead_and_keeps_the_days_already_done() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    d.tasks[0].done = true;
    materialize(&mut d, THU, 20);
    materialize(&mut d, FRI, 20);
    end(&mut d, &series, THU, 30).unwrap();
    assert_eq!(d.tasks.iter().map(|t| t.day.as_str()).collect::<Vec<_>>(), [WED]);
    assert_eq!(materialize(&mut d, SAT, 40), 0);
    assert!(matches!(end(&mut d, "outra", THU, 30), Err(AppError::Config(_))));
}

#[test]
fn a_vault_from_before_routines_still_opens_and_nothing_is_paused() {
    let old = r#"{"id":"a","title":"t","done":false,"day":"2026-12-24","created_at":1,"updated_at":1,"repetir":{"tipo":"diaria"},"serie":"a"}"#;
    let t: Task = serde_json::from_str(old).unwrap();
    assert!(!t.paused && t.rule().applies_on(FRI));
}

#[test]
fn changing_the_days_and_changing_back_the_same_day_loses_nothing() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    materialize(&mut d, FRI, 20);
    materialize(&mut d, SAT, 20);
    let steps = ["Água", "Agenda"];
    save(&mut d, &series, &draft("Começar o dia", Repeat::Weekly { weekday: 5 }, &steps), THU, 30).unwrap();
    assert!(on(&d, THU).is_empty() && on(&d, SAT).is_empty());
    save(&mut d, &series, &draft("Começar o dia", Repeat::Daily, &steps), THU, 40).unwrap();
    assert_eq!((on(&d, THU).len(), on(&d, FRI).len(), on(&d, SAT).len()), (1, 1, 1));
}

#[test]
fn a_day_deleted_by_hand_stays_deleted_after_an_edit() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    let id = on(&d, THU)[0].id.clone();
    keep_going(&mut d, &id, 25);
    d.tombstone(&id, 25);
    save(&mut d, &series, &draft("Outro nome", Repeat::Daily, &[]), THU, 30).unwrap();
    materialize(&mut d, THU, 40);
    assert!(on(&d, THU).is_empty());
    assert_eq!(on(&d, FRI)[0].title, "Outro nome");
}

#[test]
fn skipping_today_right_after_an_edit_keeps_the_edit() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    save(&mut d, &series, &draft("Bom dia", Repeat::Daily, &["Alongar"]), THU, 30).unwrap();
    let id = on(&d, THU)[0].id.clone();
    keep_going(&mut d, &id, 40);
    d.tombstone(&id, 40);
    materialize(&mut d, THU, 50);
    materialize(&mut d, FRI, 50);
    assert!(on(&d, THU).is_empty());
    assert_eq!((on(&d, FRI)[0].title.as_str(), titles(on(&d, FRI)[0])), ("Bom dia", vec!["Alongar"]));
}

#[test]
fn a_routine_closed_early_in_tarefas_stays_closed_when_a_step_is_checked() {
    let (mut d, _) = routine(Repeat::Daily, THU);
    d.tasks[0].done = true;
    let (id, step) = (d.tasks[0].id.clone(), d.tasks[0].subtasks[0].id.clone());
    check(&mut d, &id, Some(&step), true, 20).unwrap();
    assert!(d.tasks[0].done && d.tasks[0].subtasks[0].done);
}

#[test]
fn on_a_merge_an_edit_or_a_pause_beats_the_copy_another_machine_made_by_itself() {
    let (mut a, series) = routine(Repeat::Daily, WED);
    let mut b = a.clone();
    materialize(&mut a, THU, 100);
    save(&mut a, &series, &draft("Bom dia", Repeat::Daily, &[]), THU, 110).unwrap();
    pause(&mut a, &series, true, THU, 120).unwrap();
    // The other machine has not seen it yet and its clock ticks later.
    materialize(&mut b, THU, 500);
    for merged in [a.clone().merge(b.clone()), b.merge(a)] {
        assert!(on(&merged, THU).is_empty(), "the untouched copy won over the pause");
        assert_eq!(merged.tasks.iter().find(|t| t.day == THU).unwrap().title, "Bom dia");
    }
}

#[test]
fn ending_a_routine_clears_the_series_of_the_day_it_kept() {
    let (mut d, series) = routine(Repeat::Daily, WED);
    materialize(&mut d, THU, 20);
    let id = on(&d, THU)[0].id.clone();
    d.tasks.iter_mut().find(|t| t.id == id).unwrap().subtasks[0].done = true;
    end(&mut d, &series, THU, 30).unwrap();
    let kept = d.tasks.iter().find(|t| t.id == id).unwrap();
    assert_eq!((kept.repeat, kept.extended_repeat.as_ref(), kept.series.as_deref()), (None, None, None));
    assert_eq!(crate::planner::carry_over(&mut d, FRI, 40), 1);
    assert_eq!(d.tasks.iter().find(|t| t.id == id).unwrap().day, FRI);
}
