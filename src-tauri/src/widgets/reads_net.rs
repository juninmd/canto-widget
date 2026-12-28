//! The slow items that ask a server. All of them go through the caches their own tabs use.
use serde::Serialize;
use tauri::{AppHandle, Manager};

use crate::forge::filter::{ForgeFilter, Kind, Order, Section, Sort};
use crate::forge::{self, ChecksStatus};
use crate::github::checks::{self, GithubChecks, PrRef};
use crate::github::cmd_lists::{quiet_token, Github};
use crate::model::now_ms;
use crate::plain_text::one_line;
use crate::strip::readings::Ticker;
use crate::vault::AppState;
use crate::weather::{Condition, Forecast};
use crate::widgets::reads::{ROWS, TEXT};
use crate::widgets::sources::Patch;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct PrLine {
    pub reference: String,
    pub title: String,
    pub url: String,
    pub draft: bool,
    pub ci: Option<ChecksStatus>,
}

pub fn prs(app: &AppHandle) -> Option<Patch> {
    let state = app.state::<AppState>();
    let cred = quiet_token(app).ok()?;
    let filter = ForgeFilter { text: String::new(), kind: Kind::Pr, sort: Sort::Updated, order: Order::Desc };
    let items = forge::list_page::<Github>(&state.forges, &cred, Section::MyPrs, 1, &filter, false).ok()?.items;
    let refs = items.iter().take(ROWS).map(|i| PrRef { repo: i.repo.clone(), number: i.number }).collect();
    let api = GithubChecks::new(cred.as_str()).ok()?;
    let ci = checks::statuses(&state.forges.checks, &api, &checks::pick(refs), now_ms());
    let of = |repo: &str, n: u64| ci.iter().find(|c| c.repo == repo && c.number == n).map(|c| c.status);
    let line = |i: &forge::ForgeItem| PrLine {
        ci: of(&i.repo, i.number),
        reference: i.reference.clone(),
        title: one_line(&i.title, TEXT),
        url: i.url.clone(),
        draft: i.draft,
    };
    let list: Vec<PrLine> = items.iter().take(ROWS).map(line).collect();
    Some(Box::new(move |s| s.prs = list))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct MailLine {
    pub from: String,
    pub subject: String,
    pub link: String,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Mails {
    pub unread: u32,
    pub list: Vec<MailLine>,
}

pub fn gmail(app: &AppHandle) -> Option<Patch> {
    let token = crate::google::token::fresh(&app.state::<AppState>()).ok()?;
    let found = crate::gmail::list(&token, "unread", "").ok()?;
    let line = |m: &crate::gmail::Mail| MailLine {
        from: one_line(&m.from, TEXT),
        subject: one_line(&m.subject, TEXT),
        link: m.link.clone(),
    };
    let mails = Mails { unread: found.unread, list: found.important.iter().take(ROWS).map(line).collect() };
    Some(Box::new(move |s| s.mail = Some(mails)))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct HourLine {
    /// "HH:MM" in the city's own time.
    pub at: String,
    pub temp: f64,
    pub rain: u8,
    pub condition: Condition,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Hours {
    pub city: String,
    pub min: f64,
    pub max: f64,
    pub rain: u8,
    pub rain_from: Option<String>,
    pub next: Vec<HourLine>,
}

fn clock(iso: &str) -> String {
    iso.get(11..16).unwrap_or_default().to_string()
}

pub fn next_hours(city: String, f: &Forecast) -> Hours {
    let today = f.days.first();
    let line =
        |h: &crate::weather::Hour| HourLine { at: clock(&h.at), temp: h.temp, rain: h.rain, condition: h.condition };
    Hours {
        city,
        min: today.map_or(f.now.temp, |d| d.min),
        max: today.map_or(f.now.temp, |d| d.max),
        rain: today.map_or(0, |d| d.rain),
        rain_from: f.rain_from.as_deref().map(clock).filter(|t| !t.is_empty()),
        next: f.hours.iter().take(ROWS).map(line).collect(),
    }
}

pub fn hours(app: &AppHandle) -> Option<Patch> {
    let state = app.state::<crate::weather::state::WeatherState>();
    let forecast = state.forecast(false, now_ms(), crate::weather::forecast).ok()?;
    let hours = next_hours(state.place()?.city, &forecast);
    Some(Box::new(move |s| s.hours = Some(hours)))
}

pub fn market(app: &AppHandle) -> Option<Patch> {
    let view = app.state::<crate::market::cmd::MarketState>().view(false, now_ms(), crate::market::net::quotes);
    let list: Vec<Ticker> = view
        .quotes
        .iter()
        .take(ROWS)
        .map(|q| Ticker { symbol: q.symbol.clone(), price: q.price, change: q.change, currency: q.currency.clone() })
        .collect();
    if list.is_empty() {
        return None;
    }
    Some(Box::new(move |s| s.quotes = list))
}
