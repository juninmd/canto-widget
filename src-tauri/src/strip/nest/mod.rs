//! What the pill's canary feels: the main branches that broke, a CI that just passed and the PRs nobody reviews.
//! Kept in RAM only, because repository names are as private as the lists they come from.
pub mod verdict;
pub mod watch;

use std::collections::{HashMap, HashSet};
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::forge::ChecksStatus;
use crate::my_pr_events::remember;
use crate::resilient::LockExt;
use verdict::Verdict;

/// How long it sings after a CI passes.
pub const SONG_MS: i64 = 60_000;

/// The job that keeps a main branch red.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Broken {
    pub repo: String,
    pub job: String,
    /// Empty when the link isn't on github.com.
    pub url: String,
    /// The commit that broke it: one commit is one fall, however many jobs fail in it.
    pub sha: String,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Branch {
    pub repo: String,
    pub running: bool,
    pub broken: Option<Broken>,
}

/// What the webview draws; the mood itself is picked there, where the task in focus is known.
#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct Canary {
    /// Do not disturb, the focus schedule or a meeting.
    pub quiet: bool,
    pub broken: Vec<Broken>,
    /// Repository or PR whose CI just passed.
    pub passed: Option<String>,
    pub stalled: u32,
    pub stalled_hours: u32,
    /// Endpoints of the Status API tab that are down.
    pub down: u32,
}

/// The latest look at a default branch: its commit and what the CI says, or `None` when GitHub didn't answer.
pub type Look = Option<(String, Verdict)>;

#[derive(Debug, Clone, Default, PartialEq)]
pub struct Main {
    sha: String,
    broken: Option<Broken>,
    running: bool,
}

#[derive(Default)]
struct Inner {
    mains: HashMap<String, Main>,
    /// `None` until the first reading, which only seeds: a PR already green at launch is not news.
    prs: Option<HashMap<String, ChecksStatus>>,
    passed: Option<(String, i64)>,
    stalled: (u32, u32),
}

#[derive(Default)]
pub struct Nest(Mutex<Inner>);

/// One look at everything the bird follows. A list that didn't answer is `None` and keeps what was known.
#[derive(Default)]
pub struct Reading {
    pub mains: Option<Vec<(String, Look)>>,
    /// The PRs listed, and the CI of those that answered.
    pub prs: Option<(HashSet<String>, HashMap<String, ChecksStatus>)>,
    /// How many, and after how many hours a PR counts.
    pub stalled: Option<(u32, u32)>,
}

/// The next state of every main branch looked at, and one that just went green. A red main stays red until a run
/// passes: neither a new run nor a canceled one gets the bird back on its feet.
pub fn advance(prev: &HashMap<String, Main>, read: Vec<(String, Look)>) -> (HashMap<String, Main>, Option<String>) {
    let mut passed = None;
    let mut next = HashMap::new();
    for (repo, look) in read {
        let known = prev.get(&repo);
        let Some((sha, verdict)) = look else {
            next.extend(known.map(|main| (repo, main.clone())));
            continue;
        };
        let running = verdict == Verdict::Running;
        let broken = match verdict {
            Verdict::Red(job, url) => Some(Broken { repo: repo.clone(), job, url, sha: sha.clone() }),
            Verdict::Green => {
                // A short CI can start and end between two looks: green on another commit is news too.
                if known.is_some_and(|k| k.running || k.broken.is_some() || k.sha != sha) {
                    passed = Some(repo.clone());
                }
                None
            }
            Verdict::Running | Verdict::Silent => known.and_then(|k| k.broken.clone()),
        };
        next.insert(repo, Main { sha, broken, running });
    }
    (next, passed)
}

/// A PR known to be anything but green that is green now.
pub fn pr_passed(prev: &HashMap<String, ChecksStatus>, now: &HashMap<String, ChecksStatus>) -> Option<String> {
    let mut turned: Vec<&String> = now
        .iter()
        .filter(|(k, s)| **s == ChecksStatus::Success && prev.get(*k).is_some_and(|p| *p != ChecksStatus::Success))
        .map(|(k, _)| k)
        .collect();
    turned.sort();
    turned.first().map(|k| k.to_string())
}

impl Nest {
    pub fn settle(&self, read: Reading, now: i64) {
        let mut g = self.0.lock_safe();
        let mut passed = None;
        if let Some(mains) = read.mains {
            (g.mains, passed) = advance(&g.mains, mains);
        }
        if let Some((listed, prs)) = read.prs {
            passed = passed.or_else(|| g.prs.as_ref().and_then(|prev| pr_passed(prev, &prs)));
            let listed = listed.iter().map(String::as_str).collect();
            g.prs = Some(remember(g.prs.as_ref(), prs, &listed));
        }
        if let Some(what) = passed {
            g.passed = Some((what, now));
        }
        if let Some(stalled) = read.stalled {
            g.stalled = stalled;
        }
    }

    /// Locked vault, another account or the bird switched off: nothing it knew may stay.
    pub fn clear(&self) {
        *self.0.lock_safe() = Inner::default();
    }

    /// Something still running is worth looking at again soon.
    pub fn busy(&self) -> bool {
        let g = self.0.lock_safe();
        g.mains.values().any(|m| m.running)
            || g.prs.iter().flat_map(|p| p.values()).any(|s| *s == ChecksStatus::Running)
    }

    /// Every main branch followed, by name.
    pub fn mains(&self) -> Vec<Branch> {
        let g = self.0.lock_safe();
        let mut all: Vec<Branch> = g
            .mains
            .iter()
            .map(|(repo, m)| Branch { repo: repo.clone(), running: m.running, broken: m.broken.clone() })
            .collect();
        all.sort_by(|a, b| (a.broken.is_none(), &a.repo).cmp(&(b.broken.is_none(), &b.repo)));
        all
    }

    pub fn view(&self, now: i64, quiet: bool, down: u32) -> Canary {
        let g = self.0.lock_safe();
        let mut broken: Vec<Broken> = g.mains.values().filter_map(|m| m.broken.clone()).collect();
        broken.sort_by(|a, b| a.repo.cmp(&b.repo));
        Canary {
            quiet,
            broken,
            passed: g
                .passed
                .as_ref()
                .filter(|(_, at)| (0..SONG_MS).contains(&(now - at)))
                .map(|(what, _)| what.clone()),
            stalled: g.stalled.0,
            stalled_hours: g.stalled.1,
            down,
        }
    }
}

/// The bird as the pill draws it; with `ci` off it only knows whether to be quiet. Behind a locked vault it knows no names, even before the watcher clears them.
pub fn bird(app: &AppHandle, ci: bool, down: u32) -> Canary {
    let quiet = crate::do_not_disturb::quiet(app);
    if !ci {
        Canary { quiet, ..Default::default() }
    } else if app.state::<crate::vault::AppState>().is_unlocked() {
        app.state::<Nest>().view(crate::model::now_ms(), quiet, down)
    } else {
        Canary { quiet, down, ..Default::default() }
    }
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
