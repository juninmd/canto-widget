//! How much of each plan is used, for the tools that only say it when asked. Claude Code says it by itself, in its
//! status line, and OpenCode doesn't say it at all.
mod antigravity;
mod codex;
pub mod litellm;

use std::io::{BufRead, BufReader, Read, Write};
use std::process::{Child, Command, Stdio};
use std::sync::mpsc;
use std::time::{Duration, Instant};

use super::note::Meter;
use super::{config, Account, Tool};
use crate::error::Result;

const MIN: i64 = 60_000;
/// A program that takes longer than this is stuck, not slow.
const PATIENCE: Duration = Duration::from_secs(25);
const LINE_MAX: u64 = 4 * 1024 * 1024;

/// How often each tool is asked, `None` for those that are not.
pub fn every(tool: Tool) -> Option<i64> {
    match tool {
        Tool::Codex | Tool::Litellm => Some(5 * MIN),
        Tool::Antigravity => Some(10 * MIN),
        Tool::Claude | Tool::Opencode => None,
    }
}

/// Due on time, or a little after an answer ended: that is when the number moves.
pub fn due(tool: Tool, tried_at: i64, done_at: i64, now: i64) -> bool {
    let after_answer = done_at > tried_at && now - tried_at > MIN;
    every(tool).is_some_and(|wait| now - tried_at >= wait || after_answer)
}

pub fn read(account: &Account) -> Result<Vec<Meter>> {
    match account.tool {
        Tool::Codex => codex::read(&account.folder),
        Tool::Antigravity => antigravity::read(),
        Tool::Litellm => litellm::read(&account.url, &account.key),
        Tool::Claude | Tool::Opencode => Ok(Vec::new()),
    }
}

/// The tool's own program, found where the Agentes tab finds it.
fn program(bin: &str) -> Result<Command> {
    let path = std::env::var_os("PATH").unwrap_or_default();
    let pathext = std::env::var("PATHEXT").unwrap_or_default();
    let found = crate::harness::locate(bin, &path, &pathext, |p| p.is_file())
        .ok_or_else(|| config("o programa não está instalado", "the program is not installed"))?;
    let mut command = Command::new(found);
    // Its own folder would do, but a project's settings must not decide what is read here.
    command.current_dir(std::env::temp_dir()).stdin(Stdio::piped()).stdout(Stdio::piped()).stderr(Stdio::null());
    #[cfg(windows)]
    std::os::windows::process::CommandExt::creation_flags(&mut command, 0x0800_0000);
    Ok(command)
}

/// Closing stdin asks it to leave; it is only killed when it stays.
fn dismiss(mut child: Child) {
    drop(child.stdin.take());
    let until = Instant::now() + Duration::from_secs(2);
    while Instant::now() < until {
        if matches!(child.try_wait(), Ok(Some(_))) {
            return;
        }
        std::thread::sleep(Duration::from_millis(50));
    }
    let _ = child.kill();
    let _ = child.wait();
}

/// Sends `input` and returns the first line of the answer `pick` recognizes, however long the program stays open.
fn ask<T>(command: &mut Command, input: &str, pick: impl Fn(&str) -> Option<T>) -> Result<T> {
    let mut child = command.spawn()?;
    let silent = || config("o programa não respondeu", "the program did not answer");
    let (tx, rx) = mpsc::channel::<String>();
    if let Some(out) = child.stdout.take() {
        std::thread::spawn(move || {
            for line in BufReader::new(out.take(LINE_MAX)).lines().map_while(std::io::Result::ok) {
                if tx.send(line).is_err() {
                    break;
                }
            }
        });
    }
    let sent = match child.stdin.as_mut() {
        Some(stdin) => stdin.write_all(input.as_bytes()).and_then(|_| stdin.flush()),
        None => Ok(()),
    };
    let until = Instant::now() + PATIENCE;
    let mut found = None;
    while found.is_none() && sent.is_ok() {
        let left = until.saturating_duration_since(Instant::now());
        let Ok(line) = rx.recv_timeout(left) else { break };
        found = pick(&line);
    }
    dismiss(child);
    found.ok_or_else(silent)
}

/// Everything the program prints, for one that says it and leaves.
fn output(command: &mut Command) -> Result<String> {
    let mut child = command.stdin(Stdio::null()).spawn()?;
    let (tx, rx) = mpsc::channel::<String>();
    if let Some(out) = child.stdout.take() {
        std::thread::spawn(move || {
            let mut text = Vec::new();
            let _ = out.take(LINE_MAX).read_to_end(&mut text);
            let _ = tx.send(String::from_utf8_lossy(&text).into_owned());
        });
    }
    let text = rx.recv_timeout(PATIENCE);
    dismiss(child);
    text.map_err(|_| config("o programa não respondeu", "the program did not answer"))
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
