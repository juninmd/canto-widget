//! Works out what the bird has to offer. The forecast and the contacts go to the network, each at its own slow pace and
//! only when there is something to ask them; nothing here counts as use, so the vault still locks by itself.
use std::time::{Duration, Instant};

use chrono::{DateTime, Local, NaiveDateTime, Timelike};
use tauri::{AppHandle, Manager};

use super::rules::{self, Stretch};
use super::{Helper, View};
use crate::contacts::{birthday, birthday_alert};
use crate::model::now_ms;
use crate::strip::helper::config::HelperConfig;
use crate::strip::StripState;
use crate::vault::AppState;
use crate::weather::state::WeatherState;

const TICK: Duration = Duration::from_secs(20);
/// The address book is up to five requests: a failed reading waits this long before the next try.
const RETRY: Duration = Duration::from_secs(15 * 60);

fn local(ms: i64) -> NaiveDateTime {
    DateTime::from_timestamp_millis(ms).unwrap_or_default().with_timezone(&Local).naive_local()
}

/// Today's names, read once a day.
#[derive(Default)]
struct Birthdays {
    day: String,
    names: Vec<String>,
    failed: Option<Instant>,
    drive_stamp: Option<crate::resilient::FileStamp>,
    signed_in: bool,
}

impl Birthdays {
    fn of(&mut self, state: &AppState, now: NaiveDateTime) -> Vec<String> {
        let day = now.date().to_string();
        if self.day != day && self.failed.is_none_or(|at| at.elapsed() >= RETRY) {
            self.names.clear();
            let stamp = crate::resilient::file_stamp(&crate::store::drive_path(&state.dir));
            if self.drive_stamp != Some(stamp) {
                self.signed_in = state.drive_config().is_ok_and(|c| c.tokens.is_some());
                self.drive_stamp = Some(stamp);
            }
            if self.signed_in {
                match birthday_alert::read(state) {
                    Ok(all) => {
                        self.names = birthday::people_on(&all, now.date()).into_iter().map(|p| p.name).collect();
                        (self.day, self.failed) = (day, None);
                    }
                    Err(_) => self.failed = Some(Instant::now()),
                }
            }
        }
        self.names.clone()
    }
}

fn look(app: &AppHandle, cfg: &HelperConfig, stretch: &mut Stretch, birthdays: &mut Birthdays) -> Option<View> {
    let state = app.state::<AppState>();
    let (now, clock) = (now_ms(), Local::now().naive_local());
    let day = clock.date().to_string();
    let items = app.state::<crate::calendar::meeting_cache::Upcoming>().items();
    let mut view = View { day: day.clone(), ..Default::default() };
    if cfg.next || cfg.close {
        let free = rules::free(&items, now).filter(|_| cfg.next);
        (view.next, view.close) = state
            .peek(|d| {
                let next = free.map(|f| rules::picks(&d.tasks, &day, clock, now, f)).unwrap_or_default();
                let close = cfg.close.then(|| rules::close(&d.tasks, &day, clock.hour(), cfg.day_end)).flatten();
                (next, close)
            })
            .ok()?;
        view.free_until = free.and_then(|f| f.until).filter(|u| local(*u).date() == clock.date());
    }
    if cfg.pause {
        view.pause_since = stretch.look(now, crate::activity::os::idle_secs());
    }
    if cfg.rain && rules::outside(&items, now).next().is_some() {
        let weather = app.state::<WeatherState>();
        if weather.place().is_some() {
            let forecast = weather.forecast(false, now, crate::weather::forecast).ok();
            view.rain = forecast.and_then(|f| rules::rain(&items, &f.hours, now, local));
        }
    }
    if cfg.birthday {
        view.birthdays = birthdays.of(&state, clock);
    }
    Some(view)
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("helper", move || {
        let (mut stretch, mut birthdays) = (Stretch::default(), Birthdays::default());
        let mut seen = crate::resilient::wake_revision();
        loop {
            let cfg = app.state::<StripState>().cfg();
            let on = cfg.enabled && cfg.canary && app.state::<AppState>().is_unlocked();
            if on {
                let view = look(&app, &cfg.helper, &mut stretch, &mut birthdays);
                app.state::<Helper>().set(view);
            } else {
                app.state::<Helper>().set(None);
                (stretch, birthdays) = Default::default();
            }
            seen = crate::resilient::wait_watchers(seen, on.then_some(TICK));
        }
    });
}
