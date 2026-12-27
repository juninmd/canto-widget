//! From the JSON a tool hands over to the little that is kept of it.
use serde_json::Value;

use super::note::{Event, Meter, Note};

const PROJECT_MAX: usize = 60;

/// Last part of the path, whatever the system it was written on.
pub(super) fn project(cwd: &str) -> String {
    let last = cwd.trim_end_matches(['/', '\\']).rsplit(['/', '\\']).next().unwrap_or_default();
    crate::plain_text::one_line(last, PROJECT_MAX)
}

fn text<'a>(json: &'a Value, paths: &[&str]) -> &'a str {
    paths.iter().find_map(|p| json.pointer(p).and_then(Value::as_str)).unwrap_or_default()
}

/// Claude Code's two windows, there only on a subscription and after the first answer of the session.
fn claude_meters(json: &Value) -> Vec<Meter> {
    [("five_hour", 300), ("seven_day", 7 * 24 * 60)]
        .into_iter()
        .filter_map(|(key, minutes)| {
            let window = json.pointer(&format!("/rate_limits/{key}"))?;
            Some(Meter {
                minutes,
                used: Some(window.get("used_percentage")?.as_f64()?.clamp(0.0, 100.0) as f32),
                resets_at: window.get("resets_at").and_then(Value::as_i64).unwrap_or(0).saturating_mul(1000),
                ..Default::default()
            })
        })
        .collect()
}

/// OpenCode's plugin says when it happened: two calls in the same instant may start in either order.
fn moment(json: &Value, started: i64) -> i64 {
    json.get("at").and_then(Value::as_i64).filter(|at| (started - 10_000..=started).contains(at)).unwrap_or(started)
}

/// `None` when there is nothing to tell: Antigravity stops once per subtask and says so.
pub(super) fn read(account: &str, event: Event, json: &Value, at: i64) -> Option<Note> {
    if json.get("fullyIdle") == Some(&Value::Bool(false)) {
        return None;
    }
    let session = text(json, &["/session_id", "/conversationId"]);
    if event != Event::Status && session.is_empty() {
        return None;
    }
    Some(Note {
        account: account.into(),
        event,
        session: session.chars().take(100).collect(),
        project: project(text(json, &["/cwd", "/workspace/current_dir", "/workspacePaths/0"])),
        at: moment(json, at),
        meters: if event == Event::Status { claude_meters(json) } else { Vec::new() },
    })
}

/// What Claude Code shows under its prompt, since the line that is ours can't be left blank for nothing.
pub(super) fn status_line(meters: &[Meter]) -> String {
    let one = |m: &Meter| Some(format!("{} {}%", if m.minutes == 300 { "5h" } else { "7d" }, m.used?.round()));
    meters.iter().filter_map(one).collect::<Vec<_>>().join(" · ")
}
