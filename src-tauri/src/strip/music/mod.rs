//! The track another program is playing, for when the pill has nothing more urgent to show. It is asked to the media
//! controls the system itself keeps, and pausing goes through them too: no key is ever simulated.
#[cfg_attr(windows, path = "windows.rs")]
#[cfg_attr(target_os = "linux", path = "linux.rs")]
#[cfg_attr(not(any(windows, target_os = "linux")), path = "none.rs")]
mod os;

use std::sync::Mutex;
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Emitter, Manager};

use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::resilient::LockExt;
use crate::strip::{Mode, StripConfig, StripState, NEWS_EVENT, WINDOW};

const TICK: Duration = Duration::from_secs(2);
/// A paused track stays this long, so whoever paused it from the pill can go on from there.
const PAUSED_MS: i64 = 60_000;
/// Players take a moment to say that they obeyed.
const SETTLE: Duration = Duration::from_millis(250);
const TEXT_MAX: usize = 120;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Track {
    pub title: String,
    pub artist: String,
    pub playing: bool,
    /// Whether the player takes "next" now.
    pub next: bool,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Act {
    Toggle,
    Next,
}

impl Track {
    /// Any program can publish these texts, so they are cut to what a line could use; without a title there is no track.
    fn new(title: &str, artist: &str, playing: bool, next: bool) -> Option<Self> {
        let clean = |s: &str| {
            s.split(|c: char| c.is_whitespace() || c.is_control())
                .filter(|w| !w.is_empty())
                .collect::<Vec<_>>()
                .join(" ")
                .chars()
                .take(TEXT_MAX)
                .collect::<String>()
        };
        let title = clean(title);
        (!title.is_empty()).then(|| Self { title, artist: clean(artist), playing, next })
    }
}

#[derive(Default)]
struct Heard {
    track: Option<Track>,
    /// Last time it was seen playing.
    at: i64,
}

#[derive(Default)]
pub struct Music(Mutex<Heard>);

impl Music {
    /// Whether what the pill shows changed.
    fn heard(&self, track: Option<Track>, now: i64) -> bool {
        let before = self.current(now);
        {
            let mut heard = self.0.lock_safe();
            if track.as_ref().is_some_and(|t| t.playing) {
                heard.at = now;
            }
            heard.track = track;
        }
        self.current(now) != before
    }

    pub fn current(&self, now: i64) -> Option<Track> {
        let heard = self.0.lock_safe();
        heard.track.clone().filter(|t| t.playing || now - heard.at < PAUSED_MS)
    }
}

/// Only a pill that would show the track asks for it.
pub fn wanted(cfg: &StripConfig) -> bool {
    cfg.enabled && cfg.mode == Mode::One && cfg.music
}

fn refresh(app: &AppHandle, track: Option<Track>) {
    if app.state::<Music>().heard(track, now_ms()) {
        let _ = app.emit_to(WINDOW, NEWS_EVENT, ());
    }
}

/// On its own thread: a player that doesn't answer holds this one, never the pill.
pub fn watch(app: AppHandle) {
    if !os::SUPPORTED {
        return;
    }
    crate::resilient::supervise("strip-music", move || {
        let mut seen = crate::resilient::wake_revision();
        loop {
            let on = wanted(&app.state::<StripState>().cfg());
            refresh(&app, if on { os::read() } else { None });
            seen = crate::resilient::wait_watchers(seen, on.then_some(TICK));
        }
    });
}

#[tauri::command(async)]
pub fn strip_music(app: AppHandle, act: Act) -> Result<()> {
    if !os::act(act) {
        let said = crate::lang::tr("o programa de música não respondeu", "the music program did not answer");
        return Err(AppError::Config(said.into()));
    }
    std::thread::sleep(SETTLE);
    refresh(&app, os::read());
    Ok(())
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
