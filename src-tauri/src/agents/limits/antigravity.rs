//! `agy usage --json`. Its fields are not documented: these are the ones the program itself declares, looked for
//! wherever they are, so a different grouping only costs the name of the group. What isn't found is not made up.
use serde_json::Value;

use super::super::note::Meter;
use super::{config, output, program};
use crate::error::Result;

const MAX: usize = 6;

fn minutes(window: &str) -> u32 {
    let w = window.to_ascii_lowercase();
    match w.as_str() {
        "5h" | "five_hour" | "5 hours" => 300,
        "24h" | "1d" | "daily" | "day" => 24 * 60,
        "7d" | "weekly" | "week" => 7 * 24 * 60,
        _ => 0,
    }
}

fn reset(at: &Value) -> i64 {
    match at {
        Value::String(s) => chrono::DateTime::parse_from_rfc3339(s).map_or(0, |t| t.timestamp_millis()),
        _ => 0,
    }
}

fn walk(value: &Value, group: &str, found: &mut Vec<Meter>) {
    match value {
        Value::Array(list) => list.iter().for_each(|v| walk(v, group, found)),
        Value::Object(map) => {
            let word = |key: &str| map.get(key).and_then(Value::as_str).unwrap_or_default();
            let name = [word("display_name"), word("name")].into_iter().find(|n| !n.is_empty()).unwrap_or_default();
            if let Some(left) = map.get("remaining_fraction").and_then(Value::as_f64) {
                if map.get("disabled") != Some(&Value::Bool(true)) {
                    let window = minutes(word("window"));
                    let label = [group, name, if window == 0 { word("window") } else { "" }];
                    let label: Vec<&str> = label.into_iter().filter(|s| !s.is_empty()).collect();
                    found.push(Meter {
                        name: crate::plain_text::one_line(&label.join(", "), 60),
                        minutes: window,
                        used: Some(((1.0 - left) * 100.0).clamp(0.0, 100.0) as f32),
                        resets_at: map.get("reset_time").map_or(0, reset),
                        ..Default::default()
                    });
                }
                return;
            }
            let group = if name.is_empty() { group } else { name };
            map.values().for_each(|v| walk(v, group, found));
        }
        _ => {}
    }
}

pub(super) fn meters(text: &str) -> Option<Vec<Meter>> {
    let json: Value = serde_json::from_str(text.trim()).ok()?;
    let mut found = Vec::new();
    walk(&json, "", &mut found);
    found.truncate(MAX);
    (!found.is_empty()).then_some(found)
}

pub fn read() -> Result<Vec<Meter>> {
    let text = output(program("agy")?.args(["usage", "--json"]))?;
    meters(&text).ok_or_else(|| {
        config("o agy não informou o uso; entre na conta por ele", "agy did not report the usage; sign in through it")
    })
}
