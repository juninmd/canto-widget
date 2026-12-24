use serde_json::{json, Value};

/// Ready-made prompts (MCP `prompts`): plain instructions that point at the tools above. They carry no data.
const PROMPTS: &[(&str, &str, &str)] = &[
    (
        "daily_plan",
        "Plan the day from Canto",
        "Call get_briefing, then propose an order for today's tasks around the agenda. Keep it short and do not change anything.",
    ),
    (
        "standup",
        "Standup from Canto",
        "Use list_tasks (include_done, today and yesterday) and list_pull_requests to write a yesterday/today/blockers standup. Do not change anything.",
    ),
];

pub fn prompts_list() -> Value {
    json!({ "prompts": PROMPTS.iter().map(|(n, d, _)| json!({ "name": n, "description": d })).collect::<Vec<_>>() })
}

pub fn prompt_get(params: &Value) -> Result<Value, (i64, String)> {
    let name = params.get("name").and_then(Value::as_str).unwrap_or_default();
    let (_, desc, text) =
        PROMPTS.iter().find(|(n, _, _)| *n == name).ok_or((-32602, format!("unknown prompt: {name}")))?;
    Ok(json!({ "description": desc, "messages": [{ "role": "user", "content": { "type": "text", "text": text } }] }))
}
