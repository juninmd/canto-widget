use super::*;
use crate::model::{Repeat, Subtask};
use crate::routine::actions::Action;
use crate::routine::run::StepResult;

fn at(time: &str) -> NaiveDateTime {
    NaiveDateTime::parse_from_str(&format!("2026-12-24 {time}"), "%Y-%m-%d %H:%M").unwrap()
}

fn scene() -> (Task, Book) {
    let task = Task {
        id: "r1".into(),
        series: Some("r1".into()),
        day: "2026-12-24".into(),
        reminder_time: Some("08:30".into()),
        repeat: Some(Repeat::Daily),
        subtasks: vec![
            Subtask { id: "a".into(), ..Default::default() },
            Subtask { id: "b".into(), ..Default::default() },
        ],
        ..Default::default()
    };
    let mut book = Book::default();
    book.actions.insert("a".into(), Action::Page { url: "https://a.example/".into() });
    book.routines.insert("r1".into(), Settings { auto: true, time: task.reminder_time.clone(), ..Default::default() });
    (task, book)
}

#[test]
fn it_is_late_only_after_its_time_and_only_while_an_action_was_never_tried() {
    let (task, mut book) = scene();
    assert!(!is_late(&task, &book, at("08:30")) && is_late(&task, &book, at("08:31")));
    let tried = |hour: u32| {
        let when = Local.from_local_datetime(&at(&format!("{hour:02}:30"))).earliest().unwrap();
        let results = vec![StepResult { step: "a".into(), ok: false, detail: String::new() }];
        Some(LastRun { at: when.timestamp_millis(), auto: true, results })
    };
    book.routines.get_mut("r1").unwrap().last_run = tried(8);
    assert!(!is_late(&task, &book, at("09:00")), "it ran and failed: the step already says so");
    book.routines.get_mut("r1").unwrap().last_run = tried(8).map(|run| LastRun { at: run.at - 24 * 3_600_000, ..run });
    assert!(is_late(&task, &book, at("09:00")), "yesterday's run says nothing about today");
}

#[test]
fn a_paused_or_ended_routine_never_runs_alone() {
    let (task, mut book) = scene();
    assert_eq!(automatic(vec![task.clone()], &book).len(), 1);
    assert!(automatic(vec![Task { repeat: None, ..task.clone() }], &book).is_empty());
    book.routines.get_mut("r1").unwrap().paused = true;
    assert!(automatic(vec![task.clone()], &book).is_empty() && !is_late(&task, &book, at("09:00")));
}
