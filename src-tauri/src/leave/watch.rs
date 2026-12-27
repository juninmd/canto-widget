//! The watcher: once a minute, for each coming meeting with an address, warns when it is time to leave.
use std::time::Duration;

use tauri::{AppHandle, Manager};

use crate::calendar::meeting_cache::Upcoming;
use crate::leave::{is_place, leave_at, message, should_ring, LeaveState, LOOKAHEAD_MS};
use crate::meeting_alert::start_ms;
use crate::model::now_ms;
use crate::vault::AppState;

const TICK: Duration = Duration::from_secs(60);

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("leave-alert", move || loop {
        std::thread::sleep(TICK);
        let (Some(state), Some(leave)) = (app.try_state::<AppState>(), app.try_state::<LeaveState>()) else { continue };
        if !state.is_unlocked() {
            leave.clear();
            continue;
        }
        // No `touch()`: a background read must not keep the vault from auto-locking.
        let Ok(cfg) = state.traffic_config() else { continue };
        if !cfg.leave.on || cfg.api_key.is_empty() || cfg.origin.is_none() {
            continue;
        }
        let now = now_ms();
        for event in app.state::<Upcoming>().items() {
            let Some(start) = start_ms(&event) else { continue };
            if start <= now || start - now > LOOKAHEAD_MS || !is_place(&event.location) || leave.rung(&event.id) {
                continue;
            }
            let Some(minutes) = leave.minutes(&cfg, &event.location, now) else { continue };
            if should_ring(now, start, leave_at(start, minutes, cfg.leave.buffer_min)) && leave.first_ring(&event.id) {
                let (title, body) = message(&event.title, &event.start, minutes);
                crate::notification::notify_os(&app, &title, &body);
            }
        }
    });
}
