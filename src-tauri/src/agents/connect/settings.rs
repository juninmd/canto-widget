//! The JSON files of Claude Code, Codex and Antigravity. Everything that isn't ours goes back as it came.
use std::path::Path;

use serde_json::{json, Map, Value};

use super::command;
use crate::agents::note::{Event, FLAG};
use crate::agents::{Account, Tool};
use crate::error::{AppError, Result};

type Root = Map<String, Value>;

const MAX: u64 = 8 * 1024 * 1024;
/// Our own entry in Antigravity's file, where hooks are grouped by who put them there.
const GROUP: &str = "canto";
/// Seconds. The call takes a fraction of one; a stuck machine must not hold the tool.
const TIMEOUT: u32 = 10;

fn broken(file: &Path) -> AppError {
    let said = crate::lang::tr(
        "este arquivo não é um JSON válido, então nada foi mudado nele",
        "this file is not valid JSON, so nothing was changed in it",
    );
    AppError::Config(format!("{said}: {}", file.display()))
}

fn read(file: &Path) -> Result<Root> {
    if !file.exists() {
        return Ok(Root::new());
    }
    let bytes = crate::store::read_capped(file, MAX, crate::lang::tr("arquivo grande demais", "file too big"))?;
    let bytes = bytes.strip_prefix(b"\xef\xbb\xbf").unwrap_or(&bytes);
    if bytes.iter().all(u8::is_ascii_whitespace) {
        return Ok(Root::new());
    }
    match serde_json::from_slice(bytes) {
        Ok(Value::Object(root)) => Ok(root),
        _ => Err(broken(file)),
    }
}

/// Written only when something changed, through a link when the person keeps the file elsewhere, with the same access.
pub fn edit(file: &Path, change: impl FnOnce(&mut Root)) -> Result<()> {
    let mut root = read(file)?;
    let before = root.clone();
    change(&mut root);
    if root == before {
        return Ok(());
    }
    let real = std::fs::canonicalize(file).unwrap_or_else(|_| file.to_path_buf());
    let access = std::fs::metadata(&real).ok().map(|m| m.permissions());
    crate::store::write_json_atomic(&real, &root)?;
    if let Some(access) = access {
        std::fs::set_permissions(&real, access)?;
    }
    Ok(())
}

/// A call of ours, for this account: told by the flag, whatever program path is in front of it.
fn ours(entry: &Value, id: &str) -> bool {
    let command = entry.get("command").and_then(Value::as_str).unwrap_or_default();
    let args = entry.get("args").and_then(Value::as_array).into_iter().flatten().filter_map(Value::as_str);
    let words: Vec<&str> = command.split_whitespace().chain(args).collect();
    words.windows(2).any(|w| w[0] == FLAG && w[1] == id)
}

pub fn has_status_line(file: &Path, id: &str) -> bool {
    read(file).ok().and_then(|r| r.get("statusLine").cloned()).is_some_and(|line| !ours(&line, id))
}

/// (the tool's event, what narrows it, what it means here)
fn events(tool: Tool) -> &'static [(&'static str, &'static str, Event)] {
    match tool {
        Tool::Claude => &[
            ("UserPromptSubmit", "", Event::Prompt),
            ("PermissionRequest", "", Event::Waiting),
            ("Notification", "permission_prompt|elicitation_dialog", Event::Waiting),
            // Said a minute after the person interrupted an answer, which ends without a "Stop".
            ("Notification", "idle_prompt", Event::End),
            ("PostToolUse", "", Event::Tool),
            ("PostToolUseFailure", "", Event::Tool),
            ("Stop", "", Event::Done),
            ("SessionEnd", "", Event::End),
        ],
        Tool::Codex => &[
            ("UserPromptSubmit", "", Event::Prompt),
            ("PermissionRequest", "", Event::Waiting),
            ("PostToolUse", "", Event::Tool),
            ("Stop", "", Event::Done),
        ],
        Tool::Antigravity => &[("Stop", "", Event::Done)],
        Tool::Opencode | Tool::Litellm => &[],
    }
}

fn hook(account: &Account, program: &Path, event: Event) -> Value {
    match account.tool {
        // With `args` no shell is involved, and `async` lets the answer go on without waiting for us.
        Tool::Claude => json!({
            "type": "command",
            "command": program.to_string_lossy(),
            "args": command::args(&account.id, event),
            "async": true,
            "timeout": TIMEOUT,
        }),
        Tool::Antigravity => json!({
            "type": "command",
            "command": format!("{} json", command::line(program, &account.id, event, cfg!(windows))),
            "timeout": TIMEOUT,
        }),
        _ => json!({
            "type": "command",
            "command": command::line(program, &account.id, event, cfg!(windows)),
            "timeout": TIMEOUT,
        }),
    }
}

/// Takes our calls out, and with them whatever they leave empty. A shape we don't know is left alone.
pub fn clear(root: &mut Root, account: &Account) {
    if root.get("statusLine").is_some_and(|line| ours(line, &account.id)) {
        root.shift_remove("statusLine");
    }
    if account.tool == Tool::Antigravity {
        let mine = |group: &Value| {
            let stop = group.get("Stop").and_then(Value::as_array);
            stop.is_some_and(|hooks| hooks.iter().any(|h| ours(h, &account.id)))
        };
        if root.get(GROUP).is_some_and(mine) {
            root.shift_remove(GROUP);
        }
        return;
    }
    let Some(hooks) = root.get_mut("hooks").and_then(Value::as_object_mut) else { return };
    // Only what we emptied goes: an empty list the person kept is theirs.
    let mut emptied = false;
    hooks.retain(|_, groups| {
        let Some(groups) = groups.as_array_mut() else { return true };
        let before = groups.len();
        groups.retain_mut(|group| {
            let Some(list) = group.get_mut("hooks").and_then(Value::as_array_mut) else { return true };
            let calls = list.len();
            list.retain(|h| !ours(h, &account.id));
            list.len() == calls || !list.is_empty()
        });
        let gone = groups.is_empty() && before > 0;
        emptied |= gone;
        !gone
    });
    if emptied && hooks.is_empty() {
        root.shift_remove("hooks");
    }
}

pub fn set(root: &mut Root, account: &Account, program: &Path) {
    clear(root, account);
    if account.tool == Tool::Claude && !root.contains_key("statusLine") {
        let line = command::status_line(program, &account.id, cfg!(windows));
        root.insert("statusLine".into(), json!({ "type": "command", "command": line }));
    }
    if !account.on {
        return;
    }
    if account.tool == Tool::Antigravity {
        let hooks: Root = events(account.tool)
            .iter()
            .map(|(name, _, event)| (name.to_string(), json!([hook(account, program, *event)])))
            .collect();
        // Another Canto's group, or a name the person used: theirs stays.
        root.entry(GROUP).or_insert(Value::Object(hooks));
        return;
    }
    let Some(hooks) = root.entry("hooks").or_insert_with(|| json!({})).as_object_mut() else { return };
    for (name, matcher, event) in events(account.tool) {
        let mut group = json!({ "hooks": [hook(account, program, *event)] });
        if !matcher.is_empty() {
            group = json!({ "matcher": matcher, "hooks": group["hooks"] });
        }
        if let Some(groups) = hooks.entry(*name).or_insert_with(|| json!([])).as_array_mut() {
            groups.push(group);
        }
    }
}
