//! Telling each tool to call Canto. It only happens to the account the person added, in the settings file of that very
//! tool: our lines join what is there, and leave with the account. A file that doesn't parse is never rewritten.
mod command;
mod opencode;
mod settings;

use std::path::PathBuf;

use super::{Account, Tool};
use crate::error::Result;

/// The Canto the tools must call: inside an AppImage the running file is in a mount that goes away.
pub fn program() -> Result<PathBuf> {
    match std::env::var_os("APPIMAGE").filter(|p| !p.is_empty()) {
        Some(p) => Ok(PathBuf::from(p)),
        None => Ok(std::env::current_exe()?),
    }
}

/// The file of the tool that gets our lines, shown to the person before anything is written.
pub fn target(account: &Account) -> Option<PathBuf> {
    let file = match account.tool {
        Tool::Claude => "settings.json",
        Tool::Codex | Tool::Antigravity => "hooks.json",
        Tool::Opencode => "plugins/canto.js",
        Tool::Litellm => return None,
    };
    Some(account.folder.join(file))
}

/// Brings the tool's file to what the account asks: the hooks while its notices are on, and for Claude Code the status
/// line while the account exists, since that is where the usage comes from. Running it again changes nothing.
pub fn apply(account: &Account, program: &std::path::Path) -> Result<()> {
    let Some(file) = target(account) else { return Ok(()) };
    match account.tool {
        Tool::Opencode if account.on => opencode::write(&file, program, &account.id),
        Tool::Opencode => opencode::remove(&file, &account.id),
        _ => settings::edit(&file, |root| settings::set(root, account, program)),
    }
}

pub fn remove(account: &Account) -> Result<()> {
    let Some(file) = target(account) else { return Ok(()) };
    match account.tool {
        Tool::Opencode => opencode::remove(&file, &account.id),
        _ => settings::edit(&file, |root| settings::clear(root, account)),
    }
}

/// The program may have moved (an update, another folder): our lines follow it. Lines the person took out by hand stay out.
pub fn repair(account: &Account, program: &std::path::Path) -> Result<()> {
    let ours = target(account).and_then(|f| std::fs::read_to_string(f).ok()).is_some_and(|t| t.contains(&account.id));
    if ours {
        apply(account, program)?;
    }
    Ok(())
}

/// Claude Code takes one status line only, and one that is already there is not ours to replace.
pub fn own_status_line(account: &Account) -> bool {
    account.tool == Tool::Claude && target(account).is_some_and(|f| settings::has_status_line(&f, &account.id))
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
