//! The short word a tool leaves for Canto. The tool runs this same program with `--agent-note <account> <event>` and
//! its own JSON on stdin; of all that JSON only the session, the name of the project folder and the usage numbers are
//! kept, in a small file the open widget picks up. No window, no network, no conversation, and never a word on stdout
//! that the tool could take for an answer.
use std::io::{Read, Write};
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};
use serde_json::Value;

use super::said::{read, status_line};
use crate::model::now_ms;
use crate::store::{read_json, write_json_atomic};

pub const FLAG: &str = "--agent-note";
/// A tool's answer comes along in its JSON; past this it is not worth parsing to say "it moved on".
const STDIN_MAX: u64 = 32 * 1024 * 1024;
const DAY_MS: i64 = 24 * 60 * 60_000;

/// One limit of a plan. `minutes` is the length of its window, 0 when the tool doesn't say it.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct Meter {
    /// The tool's own name for it, when it has one.
    pub name: String,
    pub minutes: u32,
    /// Used %, `None` for a budget without a ceiling.
    pub used: Option<f32>,
    /// Epoch in ms, 0 when unknown.
    pub resets_at: i64,
    /// Dollars spent and the ceiling, for a budget.
    pub spent: Option<f64>,
    pub budget: Option<f64>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Event {
    /// The person asked for something.
    Prompt,
    /// A tool call ended: whatever was waiting for a yes is moving again.
    Tool,
    Waiting,
    Done,
    End,
    /// Claude Code's status line: usage numbers only.
    Status,
}

impl Event {
    fn parse(s: &str) -> Option<Self> {
        serde_json::from_value(Value::String(s.into())).ok()
    }

    pub fn word(self) -> &'static str {
        match self {
            Event::Prompt => "prompt",
            Event::Tool => "tool",
            Event::Waiting => "waiting",
            Event::Done => "done",
            Event::End => "end",
            Event::Status => "status",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Note {
    pub account: String,
    pub event: Event,
    pub session: String,
    pub project: String,
    pub at: i64,
    #[serde(default)]
    pub meters: Vec<Meter>,
}

pub fn folder(dir: &Path) -> PathBuf {
    dir.join("agentes")
}

/// One file per account, session and event: the next one of the same kind takes its place, so they never pile up.
fn file(dir: &Path, note: &Note) -> PathBuf {
    use std::hash::{Hash, Hasher};
    let mut h = std::hash::DefaultHasher::new();
    note.session.hash(&mut h);
    let session = if note.event == Event::Status { 0 } else { h.finish() };
    dir.join(format!("{}-{session:016x}-{}.json", note.account, note.event.word()))
}

/// Notes nobody picked up for a day: Canto was closed or locked.
fn sweep(dir: &Path, now: i64) {
    for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        let age = entry.metadata().ok().and_then(|m| m.modified().ok()).and_then(|t| t.elapsed().ok());
        let stays = entry.file_name().to_string_lossy().ends_with("-status.json");
        if !stays && now > 0 && age.is_some_and(|a| a.as_millis() as i64 > DAY_MS) {
            let _ = std::fs::remove_file(entry.path());
        }
    }
}

fn leave(dir: &Path, note: &Note) -> crate::error::Result<()> {
    let path = file(dir, note);
    if note.event == Event::Status {
        // The status line runs at every message; the same numbers, or none, are not worth a write.
        let before = read_json::<Note>(&path).ok().flatten().map(|n| n.meters).unwrap_or_default();
        if note.meters.is_empty() || before == note.meters {
            return Ok(());
        }
    }
    crate::store::create_private_dir(dir)?;
    if note.event == Event::Done {
        sweep(dir, note.at);
    }
    write_json_atomic(&path, note)
}

/// An id made here is a UUID; anything else would be a path someone is trying to write to.
fn valid(id: &str) -> bool {
    !id.is_empty() && id.len() <= 64 && id.chars().all(|c| c.is_ascii_alphanumeric() || c == '-')
}

/// Whether this process was started to leave a note; if so it already did, and must end without opening the app. It
/// always ends well: a hook that fails would show up as an error inside the person's tool.
pub fn left(identifier: &str) -> bool {
    let args: Vec<String> = std::env::args().skip(1).take(4).collect();
    let [flag, account, event, ..] = args.as_slice() else { return args.first().is_some_and(|a| a == FLAG) };
    if flag != FLAG {
        return false;
    }
    let at = now_ms();
    let mut body = Vec::new();
    // Read to the end even when the rest is wrong: closing the pipe early is an error on the tool's side.
    let _ = std::io::stdin().lock().take(STDIN_MAX).read_to_end(&mut body);
    let (Some(event), Some(data)) = (Event::parse(event), dirs::data_dir()) else { return true };
    let json: Value = serde_json::from_slice(&body).unwrap_or_default();
    let note = read(account, event, &json, at).filter(|_| valid(account));
    if let Some(note) = &note {
        let _ = leave(&folder(&data.join(identifier)), note);
    }
    let said = match (args.get(3).map(String::as_str), &note) {
        // Antigravity reads the answer of a hook as JSON.
        (Some("json"), _) => "{}".to_string(),
        (_, Some(note)) if event == Event::Status => status_line(&note.meters),
        _ => String::new(),
    };
    let _ = std::io::stdout().write_all(said.as_bytes());
    true
}

/// Takes the notes waiting, oldest first. The usage file stays, so the numbers are there after a restart.
pub fn take(dir: &Path) -> Vec<Note> {
    let mut notes: Vec<Note> = Vec::new();
    for entry in std::fs::read_dir(dir).into_iter().flatten().flatten() {
        let path = entry.path();
        if path.extension().is_none_or(|e| e != "json") {
            continue;
        }
        let small = entry.metadata().is_ok_and(|m| m.is_file() && m.len() < 64 * 1024);
        let note = if small { read_json::<Note>(&path).ok().flatten() } else { None };
        if note.as_ref().is_none_or(|n| n.event != Event::Status) {
            let _ = std::fs::remove_file(&path);
        }
        notes.extend(note);
    }
    notes.sort_by_key(|n| n.at);
    notes
}

/// The usage file of an account that left the list.
pub fn forget(dir: &Path, account: &str) {
    if valid(account) {
        let _ = std::fs::remove_file(dir.join(format!("{account}-{:016x}-status.json", 0)));
    }
}

#[cfg(test)]
#[path = "note_tests.rs"]
mod tests;
