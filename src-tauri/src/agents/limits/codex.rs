//! Codex answers through its `app-server`, the same door its own editor extension uses. No prompt is sent, so asking
//! doesn't spend the plan.
use std::path::Path;

use serde_json::{json, Value};

use super::super::note::Meter;
use super::{ask, config, program};
use crate::error::{AppError, Result};

const ASKED: i64 = 1;

fn script() -> String {
    let client = json!({ "name": "canto", "title": "Canto", "version": env!("CARGO_PKG_VERSION") });
    [
        json!({ "method": "initialize", "id": 0, "params": { "clientInfo": client } }),
        json!({ "method": "initialized", "params": {} }),
        json!({ "method": "account/rateLimits/read", "id": ASKED }),
    ]
    .iter()
    .map(|m| format!("{m}\n"))
    .collect()
}

fn meters(answer: &Value) -> Vec<Meter> {
    ["primary", "secondary"]
        .into_iter()
        .filter_map(|key| {
            let window = answer.pointer(&format!("/rateLimits/{key}"))?;
            Some(Meter {
                minutes: window.get("windowDurationMins").and_then(Value::as_u64).unwrap_or(0) as u32,
                used: Some(window.get("usedPercent")?.as_f64()?.clamp(0.0, 100.0) as f32),
                resets_at: window.get("resetsAt").and_then(Value::as_i64).unwrap_or(0).saturating_mul(1000),
                ..Default::default()
            })
        })
        .collect()
}

pub(super) fn answer(line: &str) -> Option<Result<Vec<Meter>>> {
    let message: Value = serde_json::from_str(line).ok()?;
    if message.get("id")?.as_i64()? != ASKED {
        return None;
    }
    let Some(error) = message.pointer("/error/message").and_then(Value::as_str) else {
        return Some(Ok(meters(message.get("result")?)));
    };
    Some(Err(if error.contains("authentication required") {
        config("entre na conta com codex login nesta pasta", "sign in with codex login in this folder")
    } else {
        AppError::Config(crate::plain_text::one_line(error, 200))
    }))
}

pub fn read(folder: &Path) -> Result<Vec<Meter>> {
    ask(program("codex")?.arg("app-server").env("CODEX_HOME", folder), &script(), answer)?
}
