//! Accounts of coding agents the person follows: how much of each plan is used, which session ended and which one is
//! waiting for them. Every fact comes from the tool itself (its hooks, its status line, its own usage command); no
//! conversation is ever read. Which files are touched, and when, is in `connect`.
pub mod cmd;
pub mod connect;
pub mod limits;
pub mod live;
pub mod note;
mod said;
mod store;
pub mod view;
pub mod watch;

use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

pub use self::store::Accounts;
use crate::error::{AppError, Result};

pub const AAD: &[u8] = b"canto.agents.v1";
const NAME_MAX: usize = 40;

pub fn path(dir: &Path) -> PathBuf {
    dir.join("agentes.json")
}

pub(crate) fn config(pt: &'static str, en: &'static str) -> AppError {
    AppError::Config(crate::lang::tr(pt, en).into())
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Tool {
    Claude,
    Codex,
    Opencode,
    Litellm,
    Antigravity,
}

impl Tool {
    /// A brand, so it is the same in every language.
    pub fn name(self) -> &'static str {
        match self {
            Tool::Claude => "Claude Code",
            Tool::Codex => "Codex",
            Tool::Opencode => "OpenCode",
            Tool::Litellm => "LiteLLM",
            Tool::Antigravity => "Antigravity",
        }
    }

    /// The tools that have a folder per account; the other two have one place only, or none.
    pub fn many_folders(self) -> bool {
        matches!(self, Tool::Claude | Tool::Codex | Tool::Opencode)
    }

    /// Where the tool keeps its settings when nobody moved them.
    pub fn default_folder(self, home: &Path) -> PathBuf {
        match self {
            Tool::Claude => home.join(".claude"),
            Tool::Codex => home.join(".codex"),
            Tool::Opencode => home.join(".config").join("opencode"),
            Tool::Antigravity => home.join(".gemini").join("config"),
            Tool::Litellm => PathBuf::new(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Account {
    pub id: String,
    pub tool: Tool,
    /// What the person calls it: "pessoal", "trabalho".
    pub name: String,
    /// Full path of the tool's settings folder; empty for LiteLLM.
    pub folder: PathBuf,
    /// LiteLLM only. The key never leaves Rust.
    pub url: String,
    pub key: String,
    /// Shown on the pill, with its notices.
    pub on: bool,
}

/// What the form sends.
#[derive(Debug, Clone, Default, Deserialize)]
pub struct Draft {
    pub name: String,
    #[serde(default)]
    pub folder: String,
    #[serde(default)]
    pub url: String,
    #[serde(default)]
    pub key: String,
}

impl Account {
    /// Checks what was typed and settles the folder, without touching anything.
    pub fn new(tool: Tool, draft: &Draft, home: &Path) -> Result<Self> {
        let name = crate::plain_text::one_line(&draft.name, NAME_MAX);
        let (url, key) = if tool == Tool::Litellm {
            (limits::litellm::address(&draft.url)?, draft.key.trim().to_string())
        } else {
            Default::default()
        };
        if tool == Tool::Litellm && (key.is_empty() || key.len() > 512 || !key.chars().all(|c| c.is_ascii_graphic())) {
            return Err(config("informe a chave do LiteLLM", "enter the LiteLLM key"));
        }
        let folder = if tool == Tool::Litellm { PathBuf::new() } else { folder(tool, &draft.folder, home)? };
        Ok(Self { id: crate::commands::new_id(), tool, name, folder, url, key, on: true })
    }
}

/// `~/` is what the tools' own docs write, so it is taken here too.
fn folder(tool: Tool, typed: &str, home: &Path) -> Result<PathBuf> {
    let typed = typed.trim();
    let usual = tool.default_folder(home);
    let path = if typed.is_empty() || !tool.many_folders() {
        usual.clone()
    } else if let Some(rest) = typed.strip_prefix("~/").or_else(|| typed.strip_prefix("~\\")) {
        home.join(rest)
    } else {
        PathBuf::from(typed)
    };
    // OpenCode and Antigravity work before their settings folder exists; anything typed has to be there.
    let made_later = path == usual && matches!(tool, Tool::Opencode | Tool::Antigravity);
    if path.is_absolute() && (path.is_dir() || made_later) {
        return Ok(path);
    }
    let said = crate::lang::tr("não achei esta pasta", "this folder was not found");
    Err(AppError::Config(format!("{said}: {}", path.display())))
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
