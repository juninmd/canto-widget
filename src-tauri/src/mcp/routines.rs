//! Routines for agents: what each one does and how it went, and running one the person already registered. An agent
//! never creates or edits a routine here, and sees neither program paths nor webhook addresses.
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};

use super::rpc::Tool;
use crate::routine::cmd::{already_running, cards, RoutineCard};
use crate::routine::run::{run_in_app, LastRun, Pick, Runs};
use crate::vault::AppState;

pub const TOOLS: &[Tool] = &[
    Tool {
        name: "list_routines",
        description: "The user's routines: steps, what each step does (page, program, webhook or by hand), how today is going, the last run and the streak.",
        perm: "tasks",
        write: false,
        schema: r#"{"type":"object","properties":{}}"#,
    },
    Tool {
        name: "run_routine",
        description: "Runs a routine the user registered: opens its pages and programs and calls its webhooks on the user's computer, then returns how each step went. Only what is left of today runs; pass `again` to repeat one already finished. Ask the user first unless they told you to run it.",
        perm: "routines_run",
        write: true,
        schema: r#"{"type":"object","properties":{"id":{"type":"string","description":"id from list_routines"},"again":{"type":"boolean"}},"required":["id"]}"#,
    },
];

fn results(run: &LastRun, card: &RoutineCard) -> Value {
    let title = |id: &str| card.steps().find(|s| s.id == id).map_or("", |s| s.title.as_str());
    let of = |r: &crate::routine::run::StepResult| json!({ "step": title(&r.step), "ok": r.ok, "detail": r.detail });
    json!({ "at_ms": run.at, "alone": run.auto, "results": run.results.iter().map(of).collect::<Vec<_>>() })
}

fn routine_json(card: &RoutineCard) -> Value {
    let r = &card.routine;
    let steps = card
        .steps()
        .map(|s| json!({ "title": s.title, "kind": card.kind(&s.id), "done": r.today.is_some() && s.done }));
    json!({
        "id": r.series, "title": r.title, "time": r.time, "runs_alone": card.auto, "paused": r.paused,
        "today": r.today.as_ref().map(|t| if t.done { "done" } else { "open" }), "missed_its_time": card.late,
        "next_day": r.next_day, "streak": r.streak, "best": r.best, "steps": steps.collect::<Vec<_>>(),
        "last_run": card.last_run.as_ref().map(|run| results(run, card)),
    })
}

/// Why `card` can't run now, in words the agent can pass on.
fn refusal(card: &RoutineCard, again: bool) -> Option<&'static str> {
    if card.routine.paused {
        return Some("this routine is paused: the user can resume it in Canto");
    }
    let mut actions = card.steps().filter(|s| card.kind(&s.id) != "manual").peekable();
    if actions.peek().is_none() {
        return Some("every step of this routine is done by hand: there is nothing to run");
    }
    let finished = card.routine.today.is_some() && actions.all(|s| s.done);
    (finished && !again).then_some("already done today: pass `again` to repeat it")
}

/// `None` when `name` is not one of these tools. The caller has checked that the vault is open.
pub fn call(app: &AppHandle, name: &str, args: &Value) -> Option<Result<Value, String>> {
    let (state, runs) = (app.state::<AppState>(), app.state::<Runs>());
    let today = chrono::Local::now().format("%Y-%m-%d").to_string();
    let list = || cards(&state, &runs, &today).map_err(|e| e.to_string());
    let find =
        |id: &str| list()?.into_iter().find(|c| c.routine.series == id).ok_or_else(|| "routine not found".to_string());
    let run = || {
        let id = args["id"].as_str().unwrap_or_default();
        let card: RoutineCard = find(id)?;
        if let Some(why) = refusal(&card, args["again"].as_bool().unwrap_or(false)) {
            return Err(why.to_string());
        }
        let last = run_in_app(app, id, &today, Pick::Button).map_err(|e| e.to_string())?;
        last.map(|run| results(&run, &card)).ok_or_else(|| already_running().to_string())
    };
    match name {
        "list_routines" => Some(list().map(|all| Value::Array(all.iter().map(routine_json).collect()))),
        "run_routine" => Some(run()),
        _ => None,
    }
}

#[cfg(test)]
#[path = "routines_tests.rs"]
mod tests;
