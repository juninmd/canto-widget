//! What the pill shows, read from what the app already keeps in RAM: nothing here asks a network or the disk.
use serde::Serialize;
use tauri::{AppHandle, Manager};
use time::format_description::well_known::Rfc3339;

use crate::calendar::AgendaItem;
use crate::resilient::LockExt;
use crate::strip::{readings, Mode, StripConfig, StripState};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct NextEvent {
    pub title: String,
    /// Minutes until it starts; 0 while it is under way.
    pub in_min: i64,
    pub meet: bool,
}

/// A line of the pill's day summary.
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct DayEvent {
    pub title: String,
    pub start_ms: i64,
    /// Room or address; a link pasted as the location says nothing in a line this short.
    pub place: String,
    pub meet: bool,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Weather {
    pub temp: f64,
    pub condition: crate::weather::Condition,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct Curves {
    pub cpu: Vec<f32>,
    pub memory: Vec<f32>,
    pub net_down: Vec<u64>,
}

#[derive(Debug, Clone, Default, PartialEq, Serialize)]
pub struct Snapshot {
    pub cpu: f32,
    pub memory: f32,
    pub weather: Option<Weather>,
    pub event: Option<NextEvent>,
    /// What is left of the agenda; filled only when the pill shows one thing at a time.
    pub agenda: Vec<DayEvent>,
    /// Sign-in code that just arrived by e-mail, under the same condition.
    pub code: Option<crate::gmail::code_watch::Code>,
    /// Image copied seconds ago, under the same condition.
    pub shot: Option<crate::clipboard::fresh::Fresh>,
    /// Track playing in another program, under the same condition.
    pub music: Option<crate::strip::music::Track>,
    /// Coding agents whose switch is on, under the same condition; `None` without any.
    pub agents: Option<crate::agents::view::View>,
    /// What the canary feels; `None` with it switched off.
    pub canary: Option<crate::strip::nest::Canary>,
    /// What the bird has to offer, under the same switch.
    pub helper: Option<crate::strip::helper::View>,
    pub reviews: u32,
    /// Used % of the system disk.
    pub disk: Option<f32>,
    /// Network bytes per second, down and up.
    pub network: (u64, u64),
    pub gpu: Option<f32>,
    /// CPU temperature in °C; often missing on Windows without elevation.
    pub temp: Option<f32>,
    pub market: Option<readings::Ticker>,
    pub health: readings::Endpoints,
    /// Last minute of CPU, memory and download, only when the charts are on.
    pub history: Option<Curves>,
    /// Battery percent and whether it is on the charger; `None` on a desktop without one.
    pub battery: Option<(f32, bool)>,
    /// Tasks still open, as the Tarefas tab last counted them.
    pub tasks: u32,
    /// First open task, offered as "Concluir" on the Tarefas card.
    pub next_task: Option<crate::tray_live::NextTask>,
    /// Alerts waiting plus unread mentions.
    pub notices: u32,
}

pub(crate) fn ms(iso: &str) -> Option<i64> {
    time::OffsetDateTime::parse(iso, &Rfc3339).ok().map(|t| t.unix_timestamp() * 1000)
}

/// First timed event that hasn't ended, in the API's own order; an all-day one is not "next".
pub fn next_event(items: &[AgendaItem], now_ms: i64) -> Option<NextEvent> {
    items.iter().filter(|e| !e.all_day).find_map(|e| {
        let (start, end) = (ms(&e.start)?, ms(&e.end)?);
        (end > now_ms).then(|| NextEvent {
            title: e.title.clone(),
            in_min: ((start - now_ms).max(0) + 59_999) / 60_000,
            meet: !e.meet.is_empty(),
        })
    })
}

/// More than this doesn't fit the summary; the Agenda tab has the rest.
const AGENDA_MAX: usize = 4;

/// Timed events that haven't ended, in the API's own order.
pub fn agenda(items: &[AgendaItem], now_ms: i64) -> Vec<DayEvent> {
    items
        .iter()
        .filter(|e| !e.all_day && ms(&e.end).is_some_and(|end| end > now_ms))
        .filter_map(|e| {
            Some(DayEvent {
                title: e.title.clone(),
                start_ms: ms(&e.start)?,
                place: if e.location.contains("://") { String::new() } else { e.location.clone() },
                meet: !e.meet.is_empty(),
            })
        })
        .take(AGENDA_MAX)
        .collect()
}

/// What the day summary needs whatever the chosen items; all of it already in RAM.
const DAY: [&str; 3] = ["tasks", "event", "reviews"];

/// Whether `item` is read for this config.
pub fn reads(cfg: &StripConfig, item: &str) -> bool {
    (cfg.mode == Mode::One && DAY.contains(&item)) || cfg.items.iter().any(|i| i == item)
}

/// Items that need the system probe; one refresh serves them all.
const SYSTEM: [&str; 7] = ["cpu", "memory", "gpu", "temp", "disk", "network", "battery"];

/// Only what the user switched on is read: the CPU probe costs a refresh, so a pill without it never pays for one.
pub fn build(app: &AppHandle, cfg: &StripConfig) -> Snapshot {
    let on = |k: &str| reads(cfg, k);
    let mut snap = Snapshot::default();
    let ci = cfg.canary && cfg.helper.ci;
    let health = (ci || on("health")).then(|| {
        let views = app.state::<crate::health::watch::HealthState>().views();
        readings::endpoints(views.into_iter().map(|v| v.health))
    });
    let health = health.unwrap_or_default();
    snap.canary = cfg.canary.then(|| crate::strip::nest::bird(app, cfg.helper.ci, health.down));
    snap.helper = cfg.canary.then(|| crate::strip::helper::view(app)).flatten();
    if cfg.mode == Mode::One {
        snap.code = app.state::<crate::gmail::code_watch::GmailCodes>().current(crate::model::now_ms());
        snap.shot = app.state::<crate::clipboard::fresh::FreshPicture>().current(crate::model::now_ms());
        snap.agents = crate::agents::view::pill(app);
        if cfg.music {
            snap.music = app.state::<crate::strip::music::Music>().current(crate::model::now_ms());
        }
    }
    if SYSTEM.iter().any(|k| on(k)) {
        let s = app.state::<crate::sysmon::SystemMonitor>().read();
        snap.cpu = s.cpu.usage;
        snap.memory = crate::sysmon::percent(s.memory.used, s.memory.total);
        snap.battery = s.battery.as_ref().map(|b| (b.percent, matches!(b.state.as_str(), "charging" | "full")));
        snap.disk = readings::system_disk(&s.disks);
        snap.network = (s.network.down_bps, s.network.up_bps);
        snap.gpu = readings::gpu(&s);
        snap.temp = s.cpu.temp_c;
        if cfg.charts {
            let h = s.history;
            snap.history = Some(Curves { cpu: h.cpu, memory: h.memory, net_down: h.net_down });
        }
    }
    if on("market") {
        snap.market = readings::ticker(&app.state::<crate::market::cmd::MarketState>().last_quotes());
    }
    if on("health") {
        snap.health = health;
    }
    let unlocked = app.state::<crate::vault::AppState>().is_unlocked();
    if on("tasks") && unlocked {
        let state = app.state::<crate::vault::AppState>();
        snap.tasks = *state.badge_tasks.lock_safe();
        snap.next_task = state.badge_next_task.lock_safe().clone();
    }
    if on("weather") {
        snap.weather = app.state::<crate::weather::state::WeatherState>().cached_now();
    }
    if on("event") && unlocked {
        let items = app.state::<crate::calendar::meeting_cache::Upcoming>().items();
        snap.event = next_event(&items, crate::model::now_ms());
        if cfg.mode == Mode::One {
            snap.agenda = agenda(&items, crate::model::now_ms());
        }
    }
    if on("reviews") {
        snap.reviews = app.state::<StripState>().reviews();
    }
    if on("notices") {
        let alerts = crate::window::alert_list(app).len() as u32;
        snap.notices =
            if unlocked { alerts + app.state::<crate::mentions::state::MentionsUnread>().count() } else { 0 };
    }
    snap
}
