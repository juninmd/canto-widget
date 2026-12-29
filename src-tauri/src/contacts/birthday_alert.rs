//! Birthday alerts from Google Contacts: who has a birthday today, in the morning, and who has one tomorrow, at the end
//! of the day. Rings from Rust (a hidden webview sleeps), once per day each, and stays due until midnight: a birthday
//! seen late is still worth a message.
use std::sync::Mutex;
use std::time::{Duration, Instant};

use chrono::{Local, NaiveDate, NaiveDateTime, Timelike};
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};

use super::birthday::{event, Moment};
use super::Contact;
use crate::error::Result;
use crate::resilient::LockExt;
use crate::vault::AppState;

const FILE: &str = "aniversarios.json";
const TICK: Duration = Duration::from_secs(60);
/// The address book is up to five requests: a failed reading waits this long before the next try.
const RETRY: Duration = Duration::from_secs(15 * 60);

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(default)]
pub struct Config {
    pub today: bool,
    /// Local hour, 0..=23.
    pub today_hour: u32,
    pub eve: bool,
    pub eve_hour: u32,
}

impl Default for Config {
    fn default() -> Self {
        Self { today: true, today_hour: 9, eve: true, eve_hour: 18 }
    }
}

/// Local days ("YYYY-MM-DD") each alert was last settled on, so a restart never repeats it.
#[derive(Debug, Default, Clone, Serialize, Deserialize)]
#[serde(default)]
pub struct Rang {
    last_today: String,
    last_eve: String,
}

#[derive(Default, Serialize, Deserialize)]
struct Saved {
    #[serde(flatten)]
    config: Config,
    #[serde(flatten)]
    rang: Rang,
}

/// Settings persisted next to the vault; not secret: two switches, two hours and two dates, never a name.
pub struct BirthdayAlerts {
    path: std::path::PathBuf,
    saved: Mutex<Saved>,
}

impl BirthdayAlerts {
    pub fn load(dir: &std::path::Path) -> Self {
        let path = dir.join(FILE);
        let saved: Option<Saved> = crate::store::read_json(&path).ok().flatten();
        Self { path, saved: Mutex::new(saved.unwrap_or_default()) }
    }

    fn set(&self, mut config: Config) -> Result<Config> {
        config.today_hour = config.today_hour.min(23);
        config.eve_hour = config.eve_hour.min(23);
        let mut saved = self.saved.lock_safe();
        saved.config = config.clone();
        crate::store::write_json_atomic(&self.path, &*saved)?;
        Ok(config)
    }

    fn due(&self, now: NaiveDateTime) -> Vec<Moment> {
        let saved = self.saved.lock_safe();
        due(now, &saved.config, &saved.rang)
    }

    fn settle(&self, moment: Moment, day: NaiveDate) -> Result<()> {
        let mut saved = self.saved.lock_safe();
        match moment {
            Moment::Today => saved.rang.last_today = day.to_string(),
            Moment::Eve => saved.rang.last_eve = day.to_string(),
        }
        crate::store::write_json_atomic(&self.path, &*saved)
    }
}

#[tauri::command]
pub fn birthday_alerts_get(alerts: State<'_, BirthdayAlerts>) -> Config {
    alerts.saved.lock_safe().config.clone()
}

#[tauri::command(async)]
pub fn birthday_alerts_set(alerts: State<'_, BirthdayAlerts>, config: Config) -> Result<Config> {
    alerts.set(config)
}

/// What is switched on, past its hour and not settled yet on this day.
pub fn due(now: NaiveDateTime, cfg: &Config, rang: &Rang) -> Vec<Moment> {
    let day = now.date().to_string();
    let mut out = Vec::new();
    if cfg.today && now.hour() >= cfg.today_hour && rang.last_today != day {
        out.push(Moment::Today);
    }
    if cfg.eve && now.hour() >= cfg.eve_hour && rang.last_eve != day {
        out.push(Moment::Eve);
    }
    out
}

pub(crate) fn read(state: &AppState) -> Result<Vec<Contact>> {
    Ok(super::list(&crate::google::token::fresh(state)?)?.items)
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("birthday-alert", move || {
        let mut failed: Option<Instant> = None;
        loop {
            std::thread::sleep(TICK);
            let state = app.state::<AppState>();
            let alerts = app.state::<BirthdayAlerts>();
            let now = Local::now().naive_local();
            let moments = alerts.due(now);
            // Do not disturb leaves it unsettled, so it rings when the silence ends.
            if moments.is_empty() || !state.is_unlocked() || crate::do_not_disturb::quiet(&app) {
                continue;
            }
            let signed_in = state.drive_config().is_ok_and(|c| c.tokens.is_some());
            if !signed_in || failed.is_some_and(|at| at.elapsed() < RETRY) {
                continue;
            }
            let contacts = match read(&state) {
                Ok(list) => list,
                Err(e) => {
                    eprintln!("aniversarios: leitura dos contatos falhou: {e}");
                    failed = Some(Instant::now());
                    continue;
                }
            };
            failed = None;
            for moment in moments {
                // Settled first: a failed ring must not be retried every minute until midnight.
                if alerts.settle(moment, now.date()).is_err() {
                    continue;
                }
                if let Some(e) = event(moment, now.date(), &contacts, crate::lang::english()) {
                    let _ = crate::window::open_alert(&app, e);
                }
            }
        }
    });
}

#[cfg(test)]
#[path = "birthday_alert_tests.rs"]
mod tests;
