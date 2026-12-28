//! One reader per slow item of this computer (`reads_net.rs` has the others). Each returns a short list, already cut to what a card has room for.
use std::path::Path;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::dev::exec;
use crate::model::VaultData;
use crate::plain_text::one_line;
use crate::resilient::LockExt;
use crate::vault::AppState;
use crate::widgets::sources::{Patch, Sources};
use crate::widgets::WidgetsConfig;

pub const ROWS: usize = 6;
pub const TEXT: usize = 90;
const REPOS: usize = 12;

/// The temperature comes from the same reading as the hours, and the "rain" line too.
pub fn wanted(cfg: &WidgetsConfig, item: &str) -> bool {
    cfg.shows(item) || (item == "hours" && cfg.shows("weather"))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct TaskLine {
    pub id: String,
    pub title: String,
    pub at: Option<String>,
}

/// Today's open tasks in the tab's own order, and how many there are in all.
pub fn open_tasks(d: &VaultData, day: &str) -> (Vec<TaskLine>, u32) {
    let mut list: Vec<_> = d.tasks.iter().filter(|t| t.day == day && !t.done && !t.hidden()).collect();
    list.sort_by_key(|t| (t.order.unwrap_or(t.created_at), t.created_at));
    let line = |t: &&crate::model::Task| TaskLine {
        id: t.id.clone(),
        title: one_line(&t.title, TEXT),
        at: t.reminder_time.clone(),
    };
    (list.iter().take(ROWS).map(line).collect(), list.len() as u32)
}

pub fn tasks(app: &AppHandle) -> Option<Patch> {
    let day = chrono::Local::now().format("%Y-%m-%d").to_string();
    let state = app.state::<AppState>();
    // Neither `read` (counts as use) nor `in_background` (copies the whole vault).
    let (list, open) = state.session.lock_safe().as_ref().map(|s| open_tasks(&s.data, &day))?;
    Some(Box::new(move |s| (s.tasks, s.open_tasks) = (list, open)))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ClipLine {
    pub id: String,
    pub text: String,
    pub image: bool,
}

pub fn clips(app: &AppHandle) -> Option<Patch> {
    let state = app.state::<AppState>();
    let revision = state.clip_revision();
    if *app.state::<Sources>().clips.lock_safe() == revision {
        return Some(Box::new(|_| {}));
    }
    let items = state.clip_load().ok()?.items;
    let line = |i: &crate::clipboard::ClipItem| ClipLine {
        id: i.id.clone(),
        text: one_line(&i.text, TEXT),
        image: i.image.is_some(),
    };
    let list: Vec<ClipLine> = items.iter().take(ROWS).map(line).collect();
    *app.state::<Sources>().clips.lock_safe() = revision;
    Some(Box::new(move |s| s.clips = list))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct PortLine {
    pub port: u16,
    pub name: String,
    pub project: String,
}

/// Servers running from a folder of the user's; the system's own listeners have none.
pub fn dev_ports(all: Vec<crate::dev::ports::PortEntry>) -> Vec<PortLine> {
    let mut list: Vec<PortLine> = all
        .into_iter()
        .filter(|p| p.proto == "TCP" && !p.cwd.is_empty() && p.port >= 1024)
        .filter_map(|p| {
            let project = Path::new(&p.cwd).file_name()?.to_string_lossy().into_owned();
            Some(PortLine { port: p.port, name: p.name, project })
        })
        .collect();
    list.sort_by_key(|p| p.port);
    list.dedup_by_key(|p| p.port);
    list.truncate(ROWS);
    list
}

pub fn ports(_: &AppHandle) -> Option<Patch> {
    let list = dev_ports(crate::dev::ports::list());
    Some(Box::new(move |s| s.ports = list))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct BoxLine {
    pub name: String,
    pub up: bool,
    pub health: String,
}

/// Only `docker ps`: the tab's reading also asks for usage, which takes seconds.
pub fn docker(_: &AppHandle) -> Option<Patch> {
    let args = ["ps", "-a", "--format", "{{json .}}"];
    let out = exec::run("docker", &args, None, exec::QUICK).filter(|o| o.ok)?;
    let mut list: Vec<BoxLine> = crate::dev::docker::parse_containers(&out.stdout, "")
        .into_iter()
        .map(|c| BoxLine { up: c.state == "running", name: c.name, health: c.health })
        .collect();
    list.sort_by_key(|c| (c.health != "bad", !c.up, c.name.clone()));
    list.truncate(ROWS);
    Some(Box::new(move |s| s.docker = list))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct RepoLine {
    pub name: String,
    pub branch: String,
    pub dirty: u32,
    pub ahead: u32,
    pub behind: u32,
}

/// The folders of the Dev tab; what has work pending comes first.
pub fn git(app: &AppHandle) -> Option<Patch> {
    let saved = crate::dev::cmd::load(&app.state::<AppState>());
    let found = saved.roots.iter().flat_map(|r| crate::dev::git::find_repos(Path::new(r), saved.depth));
    let mut list: Vec<RepoLine> = found
        .take(REPOS)
        .map(|p| crate::dev::git::repo_info(&p, ""))
        .map(|r| RepoLine { name: r.name, branch: r.branch, dirty: r.dirty, ahead: r.ahead, behind: r.behind })
        .collect();
    list.sort_by_key(|r| (r.dirty + r.ahead + r.behind == 0, r.name.clone()));
    list.truncate(ROWS);
    Some(Box::new(move |s| s.git = list))
}

#[cfg(test)]
#[path = "reads_tests.rs"]
mod tests;
