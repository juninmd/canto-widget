//! What no other part of the app keeps in RAM: read in the background, only while a widget shows it, and never as use
//! of the vault (`touch`), so a widget left on the screen doesn't keep it open.
use std::collections::BTreeSet;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::resilient::LockExt;
use crate::strip::readings::Ticker;
use crate::vault::AppState;
use crate::widgets::reads::{self, ClipLine, PortLine, RepoLine, TaskLine};
use crate::widgets::reads_net::{self, Hours, Mails, PrLine};

const TICK: Duration = Duration::from_secs(5);

/// Items that come from no vault and no account.
const PUBLIC: [&str; 2] = ["hours", "market"];

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct Slow {
    pub tasks: Vec<TaskLine>,
    pub open_tasks: u32,
    pub clips: Vec<ClipLine>,
    pub prs: Vec<PrLine>,
    pub mail: Option<Mails>,
    pub hours: Option<Hours>,
    pub quotes: Vec<Ticker>,
    pub ports: Vec<PortLine>,
    pub docker: Vec<reads::BoxLine>,
    pub git: Vec<RepoLine>,
    /// Items read at least once, so the page tells "nothing" from "not yet".
    pub ready: BTreeSet<&'static str>,
    /// Items whose last reading failed: no account, no program, no network.
    pub failed: BTreeSet<&'static str>,
}

impl Slow {
    /// Without what comes from the vault or from an account.
    pub fn public(&self) -> Self {
        let own = |of: &BTreeSet<&'static str>| of.iter().copied().filter(|i| PUBLIC.contains(i)).collect();
        let (ready, failed) = (own(&self.ready), own(&self.failed));
        Self { hours: self.hours.clone(), quotes: self.quotes.clone(), ready, failed, ..Default::default() }
    }
}

/// Sets the part it read.
pub type Patch = Box<dyn FnOnce(&mut Slow) + Send>;

pub struct Source {
    pub item: &'static str,
    pub every: Duration,
    /// Needs the vault open; forgotten when it locks.
    pub private: bool,
    pub read: fn(&AppHandle) -> Option<Patch>,
}

#[derive(Default)]
pub struct Sources {
    slow: Mutex<Slow>,
    /// Goes up at each lock, so a thread that was busy through a lock and an unlock still knows to read again.
    locks: AtomicU64,
    /// Revision of the clips in `slow`: opening a long history again for nothing would hold the vault.
    pub clips: Mutex<String>,
}

impl Sources {
    pub fn view(&self) -> Slow {
        self.slow.lock_safe().clone()
    }

    /// Whether what a widget shows changed.
    pub fn settle(&self, item: &'static str, patch: Option<Patch>) -> bool {
        let mut now = self.slow.lock_safe();
        let before = now.clone();
        match patch {
            Some(patch) => {
                patch(&mut now);
                now.failed.remove(item);
            }
            None => {
                now.failed.insert(item);
            }
        }
        now.ready.insert(item);
        *now != before
    }

    pub fn forget_private(&self) {
        let mut now = self.slow.lock_safe();
        *now = now.public();
        self.clips.lock_safe().clear();
        self.locks.fetch_add(1, Ordering::Relaxed);
    }
}

/// Whether it is this source's turn.
pub fn due(shown: bool, unlocked: bool, source: &Source, since: Option<Duration>) -> bool {
    shown && (unlocked || !source.private) && since.is_none_or(|t| t >= source.every)
}

const fn secs(n: u64) -> Duration {
    Duration::from_secs(n)
}

/// This computer, and the network, each on a thread of its own: a slow server must not hold the task list.
const LOCAL: [Source; 5] = [
    Source { item: "tasks", every: secs(5), private: true, read: reads::tasks },
    Source { item: "clips", every: secs(5), private: true, read: reads::clips },
    Source { item: "ports", every: secs(20), private: true, read: reads::ports },
    Source { item: "docker", every: secs(30), private: true, read: reads::docker },
    Source { item: "git", every: secs(90), private: true, read: reads::git },
];
const REMOTE: [Source; 4] = [
    Source { item: "prs", every: secs(300), private: true, read: reads_net::prs },
    Source { item: "gmail", every: secs(180), private: true, read: reads_net::gmail },
    // Both have a cache of their own (30 and 15 minutes), shared with their tabs.
    Source { item: "hours", every: secs(300), private: false, read: reads_net::hours },
    Source { item: "market", every: secs(300), private: false, read: reads_net::market },
];

fn run(app: AppHandle, name: &'static str, sources: &'static [Source]) {
    crate::resilient::supervise(name, move || {
        let mut last: Vec<Option<Instant>> = vec![None; sources.len()];
        let (mut open, mut locks) = (false, 0);
        let mut seen = crate::resilient::wake_revision();
        loop {
            let cfg = app.state::<crate::widgets::WidgetsState>().cfg();
            let unlocked = app.state::<AppState>().is_unlocked();
            if open && !unlocked {
                app.state::<Sources>().forget_private();
                // Even with nothing forgotten here: the agenda and the agents on screen come from elsewhere.
                crate::widgets::news(&app);
            }
            let now = app.state::<Sources>().locks.load(Ordering::Relaxed);
            if (open, locks) != (unlocked, now) {
                (open, locks) = (unlocked, now);
                sources.iter().zip(&mut last).filter(|(s, _)| s.private).for_each(|(_, l)| *l = None);
            }
            for (source, last) in sources.iter().zip(&mut last) {
                if !due(reads::wanted(&cfg, source.item), unlocked, source, last.map(|t| t.elapsed())) {
                    continue;
                }
                *last = Some(Instant::now());
                let patch = (source.read)(&app);
                // The vault may have locked while a server was answering.
                let still = !source.private || app.state::<AppState>().is_unlocked();
                if still && app.state::<Sources>().settle(source.item, patch) {
                    crate::widgets::news(&app);
                }
            }
            let any = crate::widgets::windows::supported() && sources.iter().any(|s| reads::wanted(&cfg, s.item));
            seen = crate::resilient::wait_watchers(seen, any.then_some(TICK));
        }
    });
}

pub fn watch(app: AppHandle) {
    run(app.clone(), "widgets-local", &LOCAL);
    run(app, "widgets-net", &REMOTE);
}
