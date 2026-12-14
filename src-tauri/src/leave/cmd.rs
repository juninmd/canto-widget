//! Commands of "Saia às": the switch and margin, and the estimate the Agenda shows under the next meeting.
use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::blocking::run;
use crate::error::Result;
use crate::leave::{is_place, leave_at, LeavePrefs, LeaveState, LOOKAHEAD_MS};
use crate::model::now_ms;
use crate::traffic::cmd::{config, save};
use crate::traffic::TrafficStatus;

#[derive(Debug, Serialize)]
pub struct LeaveEstimate {
    pub minutes: u32,
    /// When to leave, in ms.
    pub leave_at: i64,
}

#[tauri::command]
pub async fn traffic_set_leave(app: AppHandle, on: bool, buffer_min: u32) -> Result<TrafficStatus> {
    run(move || {
        let mut cfg = config(&app)?;
        cfg.leave = LeavePrefs { on, buffer_min }.clean();
        save(&app, &cfg)
    })
    .await
}

/// The drive to the meeting's address and when to leave; `None` while the switch is off, the Mapa is not set up,
/// the location is not an address or the meeting is not near.
#[tauri::command]
pub async fn leave_estimate(app: AppHandle, location: String, start_ms: i64) -> Result<Option<LeaveEstimate>> {
    run(move || {
        let now = now_ms();
        if !is_place(&location) || start_ms <= now || start_ms - now > LOOKAHEAD_MS {
            return Ok(None);
        }
        let cfg = config(&app)?;
        if !cfg.leave.on {
            return Ok(None);
        }
        let minutes = app.state::<LeaveState>().minutes(&cfg, location.trim(), now);
        Ok(minutes
            .map(|minutes| LeaveEstimate { minutes, leave_at: leave_at(start_ms, minutes, cfg.leave.buffer_min) }))
    })
    .await
}
