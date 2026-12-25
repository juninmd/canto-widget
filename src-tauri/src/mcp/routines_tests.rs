use std::collections::HashMap;

use super::*;
use crate::model::{Repeat, Subtask, Task, VaultData};
use crate::routine::actions::{Action, Book, Webhook};
use crate::routine::cmd::card;
use crate::routine::run::StepResult;

const THU: &str = "2026-12-24";

fn sample(change: impl FnOnce(&mut Task)) -> RoutineCard {
    let step = |id: &str, title: &str| Subtask { id: id.into(), title: title.into(), ..Default::default() };
    let mut task = Task {
        id: "r1".into(),
        series: Some("r1".into()),
        title: "Deploy".into(),
        day: THU.into(),
        repeat: Some(Repeat::Daily),
        subtasks: vec![step("a", "Avisar"), step("b", "Editor"), step("c", "Conferir")],
        ..Default::default()
    };
    change(&mut task);
    let hook = Webhook {
        method: Default::default(),
        url: "https://hooks.example/T00/s3gredo".into(),
        body: "corpo privado".into(),
        header: "X-Token".into(),
        secret: "tok3n".into(),
    };
    let actions = HashMap::from([
        ("a".to_string(), Action::Webhook(hook)),
        ("b".to_string(), Action::Program { path: "/home/ana/apps/editor".into(), args: "--projeto x".into() }),
    ]);
    let mut book = Book { actions, ..Default::default() };
    let results = vec![StepResult { step: "a".into(), ok: false, detail: "HTTP 503".into() }];
    book.routines.entry("r1".into()).or_default().last_run = Some(LastRun { at: 7, auto: true, results });
    let d = VaultData { tasks: vec![task], ..Default::default() };
    card(crate::routine::view::list(&d, THU).remove(0), &book)
}

#[test]
fn an_agent_reads_what_a_routine_does_but_never_where_it_goes() {
    let v = routine_json(&sample(|t| t.subtasks[2].done = true));
    let kinds: Vec<&str> = v["steps"].as_array().unwrap().iter().map(|s| s["kind"].as_str().unwrap()).collect();
    assert_eq!(kinds, ["webhook", "program", "manual"]);
    assert_eq!((v["today"].as_str(), v["steps"][2]["done"].as_bool()), (Some("open"), Some(true)));
    assert_eq!(v["last_run"]["results"][0], json!({ "step": "Avisar", "ok": false, "detail": "HTTP 503" }));
    let text = v.to_string();
    for private in ["hooks.example", "s3gredo", "tok3n", "corpo", "/home/ana", "--projeto"] {
        assert!(!text.contains(private), "{private} leaked: {text}");
    }
}

#[test]
fn a_finished_routine_only_repeats_when_asked_and_a_paused_one_never_runs() {
    assert_eq!(refusal(&sample(|_| {}), false), None);
    let done = || sample(|t| t.subtasks[..2].iter_mut().for_each(|s| s.done = true));
    assert!(refusal(&done(), false).unwrap().contains("again"));
    assert_eq!(refusal(&done(), true), None);
    assert!(refusal(&sample(|t| t.paused = true), true).unwrap().contains("paused"));
    let by_hand = sample(|t| t.subtasks.retain(|s| s.id == "c"));
    assert!(refusal(&by_hand, true).unwrap().contains("by hand"));
}

#[test]
fn running_has_its_own_switch_off_by_default() {
    let run = TOOLS.iter().find(|t| t.name == "run_routine").unwrap();
    let agreed_to_other_actions = crate::mcp::Perms { actions_write: true, ..Default::default() };
    assert!(run.write && !agreed_to_other_actions.allows(run.perm));
}
