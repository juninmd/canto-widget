use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

/// Task repeat rule. `weekday` for `Weekly`: 0 = Sunday ... 6 = Saturday.
#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(tag = "tipo", rename_all = "snake_case")]
pub enum Repeat {
    #[serde(rename = "diaria")]
    Daily,
    #[serde(rename = "dias_uteis")]
    Weekdays,
    #[serde(rename = "semanal")]
    Weekly {
        #[serde(rename = "dia")]
        weekday: u8,
    },
}

/// `day` for `Monthly`: 1-31, matched exactly (a 30-day month has no 31st, so it just doesn't fire that month).
/// `days` for `SpecificDays`: 0 = Sunday ... 6 = Saturday, same as `Repeat::Weekly`.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(tag = "tipo", rename_all = "snake_case")]
pub enum ExtendedRepeat {
    Monthly { day: u8 },
    SpecificDays { days: Vec<u8> },
}

/// Valid "YYYY-MM-DD", or `None`. The day comes from the webview: don't trust the format.
fn civil(day: &str) -> Option<(i64, u32, u32)> {
    let b = day.as_bytes();
    if b.len() != 10 || b[4] != b'-' || b[7] != b'-' {
        return None;
    }
    let num = |r: std::ops::Range<usize>| day.get(r)?.parse::<u32>().ok();
    let (y, m, d) = (num(0..4)?, num(5..7)?, num(8..10)?);
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let max_day = match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if leap => 29,
        2 => 28,
        _ => return None,
    };
    (1..=max_day).contains(&d).then_some((y as i64, m, d))
}

/// 0 = Sunday ... 6 = Saturday (Howard Hinnant's days_from_civil algorithm).
pub fn weekday_of(day: &str) -> Option<u8> {
    let (y, m, d) = civil(day)?;
    let y = if m <= 2 { y - 1 } else { y };
    let era = y.div_euclid(400);
    let yoe = y - era * 400;
    let mp = (m as i64 + 9) % 12;
    let doy = (153 * mp + 2) / 5 + d as i64 - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    let days = era * 146_097 + doe - 719_468;
    Some((days + 4).rem_euclid(7) as u8)
}

impl Repeat {
    pub fn applies_on(&self, day: &str) -> bool {
        match (self, weekday_of(day)) {
            (_, None) => false,
            (Repeat::Daily, _) => true,
            (Repeat::Weekdays, Some(s)) => (1..=5).contains(&s),
            (Repeat::Weekly { weekday: target }, Some(s)) => *target == s,
        }
    }
}

impl ExtendedRepeat {
    pub fn applies_on(&self, day: &str) -> bool {
        match self {
            ExtendedRepeat::Monthly { day: target } => civil(day).is_some_and(|(_, _, d)| d == *target as u32),
            ExtendedRepeat::SpecificDays { days } => weekday_of(day).is_some_and(|s| days.contains(&s)),
        }
    }
}

/// "YYYY-MM-DD", the one format days travel and are compared in.
pub fn format_day(day: NaiveDate) -> String {
    day.format("%Y-%m-%d").to_string()
}

/// The strict check comes first: chrono alone would also take "2026-9-5", which breaks string comparison.
pub fn parse_day(day: &str) -> Option<NaiveDate> {
    civil(day).and_then(|(y, m, d)| NaiveDate::from_ymd_opt(y as i32, m, d))
}

/// One of the two recurrence kinds a task can hold, as a single thing to ask.
#[derive(Debug, Clone, Copy)]
pub struct Rule<'a>(pub Option<Repeat>, pub Option<&'a ExtendedRepeat>);

/// Far enough for the rarest rule (the 31st, or February 29th's month) to come up again.
const LOOK_AHEAD: usize = 400;

impl<'r> Rule<'r> {
    pub fn is_none(&self) -> bool {
        self.0.is_none() && self.1.is_none()
    }

    pub fn applies_on(&self, day: &str) -> bool {
        self.0.is_some_and(|r| r.applies_on(day)) || self.1.is_some_and(|r| r.applies_on(day))
    }

    /// Days the rule applies on, from `from` (included) onwards.
    pub fn days_from(self, from: &str) -> impl Iterator<Item = String> + use<'r> {
        let first = parse_day(from);
        first
            .into_iter()
            .flat_map(|d| d.iter_days().take(LOOK_AHEAD))
            .map(format_day)
            .filter(move |d| self.applies_on(d))
    }
}
