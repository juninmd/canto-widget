//! One reading for every widget on screen: the pill's own snapshot (RAM only) plus what `sources.rs` keeps fresh.
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::resilient::LockExt;
use crate::strip::nest::{Branch, Nest};
use crate::strip::snapshot::{self, Snapshot};
use crate::strip::{Mode, StripConfig};
use crate::widgets::sources::{Slow, Sources};
use crate::widgets::{WidgetsConfig, WidgetsState};

/// Widgets that ask within the same second share one reading, so ten of them cost the probe of one.
const SHARE: Duration = Duration::from_millis(900);
const ALERTS_MAX: usize = 5;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Note {
    pub id: String,
    pub title: String,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct Feed {
    pub locked: bool,
    pub now: Snapshot,
    pub slow: Slow,
    /// Main branches the user works on, broken ones first.
    pub mains: Vec<Branch>,
    pub alerts: Vec<Note>,
    pub mentions: u32,
}

#[derive(Default)]
pub struct Shared(Mutex<Option<(Instant, Feed)>>);

impl Shared {
    /// Something just came in: the next widget to ask reads again.
    pub fn stale(&self) {
        *self.0.lock_safe() = None;
    }
}

/// What the pill's reader needs to know to read for all of them at once.
fn pill_config(cfg: &WidgetsConfig) -> StripConfig {
    let mut items: Vec<String> = cfg.shown().flat_map(|w| w.items.iter().cloned()).collect();
    if cfg.shows("agenda") {
        items.push("event".into());
    }
    let one = ["event", "agenda", "sessions", "usage", "music"].iter().any(|i| cfg.shows(i));
    StripConfig {
        items,
        mode: if one { Mode::One } else { Mode::All },
        charts: true,
        canary: false,
        music: cfg.shows("music"),
        ..Default::default()
    }
}

/// The page says the vault is locked; names, titles and counts don't get as far as it.
fn hush(now: &mut Snapshot) {
    (now.event, now.next_task, now.agents) = (None, None, None);
    now.agenda.clear();
    (now.reviews, now.tasks, now.notices) = Default::default();
}

fn build(app: &AppHandle) -> Feed {
    let cfg = app.state::<WidgetsState>().cfg();
    let mut now = snapshot::build(app, &pill_config(&cfg));
    // These two belong to the pill alone: they show for seconds, where the eye already goes.
    (now.code, now.shot) = (None, None);
    let locked = !app.state::<crate::vault::AppState>().is_unlocked();
    if locked {
        hush(&mut now);
        return Feed { locked, now, slow: app.state::<Sources>().view().public(), ..Default::default() };
    }
    let alerts = if cfg.shows("notices") { crate::window::alert_list(app) } else { Vec::new() };
    Feed {
        locked,
        now,
        slow: app.state::<Sources>().view(),
        mains: if cfg.shows("main") { app.state::<Nest>().mains() } else { Vec::new() },
        alerts: alerts.into_iter().take(ALERTS_MAX).map(|a| Note { id: a.id, title: a.title }).collect(),
        mentions: app.state::<crate::mentions::state::MentionsUnread>().count(),
    }
}

pub fn read(app: &AppHandle) -> Feed {
    let shared = app.state::<Shared>();
    // Held while reading, so the others wait for this one instead of reading too.
    let mut last = shared.0.lock_safe();
    if let Some((at, feed)) = last.as_ref() {
        if at.elapsed() < SHARE {
            return feed.clone();
        }
    }
    let feed = build(app);
    *last = Some((Instant::now(), feed.clone()));
    feed
}

#[cfg(test)]
#[path = "feed_tests.rs"]
mod tests;
