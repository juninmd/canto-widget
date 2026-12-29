//! A calendar published as an `.ics` address, reduced to the same items the Google agenda uses. The file is untrusted.
use std::collections::BTreeMap;

use calcard::common::timezone::Tz;
use calcard::icalendar::dates::TimeOrDelta;
use calcard::icalendar::{
    ICalendar, ICalendarComponent, ICalendarComponentType, ICalendarProperty, ICalendarStatus, ICalendarValue,
};
use calcard::{Entry, Parser};
use chrono::{DateTime, Datelike, Duration, Local, NaiveDate, TimeZone, Utc};

use super::AgendaItem;
use crate::plain_text::plain_text;

/// What one address may put on the agenda; a year of a busy team stays far below it.
pub const MAX_ITEMS: usize = 5_000;
const MAX_RULES: usize = 20_000;
const DESCRIPTION_CHARS: usize = 1500;
const TEXT_CHARS: usize = 300;

pub struct Parsed {
    /// The name the calendar gives itself, when it does.
    pub name: String,
    pub items: Vec<AgendaItem>,
}

/// `None` when the text is not a calendar. A parser panic on a hostile file counts as that too.
pub fn parse(text: &str, from: DateTime<Utc>, to: DateTime<Utc>) -> Option<Parsed> {
    std::panic::catch_unwind(|| read(text, from, to)).ok().flatten()
}

fn read(text: &str, from: DateTime<Utc>, to: DateTime<Utc>) -> Option<Parsed> {
    let mut parser = Parser::new(text);
    let (mut name, mut items, mut found) = (String::new(), Vec::new(), false);
    loop {
        match parser.entry() {
            Entry::ICalendar(cal) => {
                found = true;
                if name.is_empty() {
                    name = cal.components.first().map(calendar_name).unwrap_or_default();
                }
                expand(cal, from, to, &mut items);
            }
            Entry::Eof => break,
            _ => {}
        }
    }
    items.sort_by_key(start_ms);
    items.truncate(MAX_ITEMS);
    found.then_some(Parsed { name, items })
}

fn calendar_name(root: &ICalendarComponent) -> String {
    let named = root.entries.iter().find(|e| e.name.as_str().eq_ignore_ascii_case("X-WR-CALNAME"));
    named.and_then(|e| e.values.first()).and_then(|v| v.as_text()).map(|t| plain_text(t, 60)).unwrap_or_default()
}

/// One event at a time (its rule and the days changed on their own): a rule with no end can't eat the others' share.
fn expand(cal: ICalendar, from: DateTime<Utc>, to: DateTime<Utc>, out: &mut Vec<AgendaItem>) {
    let mut zones = Vec::new();
    let mut events: BTreeMap<String, Vec<ICalendarComponent>> = BTreeMap::new();
    for (n, mut comp) in cal.components.into_iter().enumerate() {
        comp.component_ids.clear();
        match comp.component_type {
            ICalendarComponentType::VTimezone => zones.push(comp),
            ICalendarComponentType::VEvent => {
                // The library pairs a changed day with its rule only under equal sequences, and servers raise just one.
                comp.entries.retain(|e| e.name != ICalendarProperty::Sequence);
                let key = comp.uid().map_or_else(|| format!("#{n}"), String::from);
                events.entry(key).or_default().push(comp);
            }
            _ => {}
        }
    }
    for (uid, mut group) in events {
        // The rule goes first and only once: a file that repeats an event would otherwise show it twice.
        let mut ruled = false;
        group.retain(|c| c.is_recurrence_override() || !std::mem::replace(&mut ruled, true));
        let (limit, zone) = (steps(&group, to), zone_of(&group));
        let mut one = ICalendar { components: zones.clone() };
        one.components.append(&mut group);
        for event in one.expand_dates(zone, limit).events {
            let Some(comp) = one.components.get(event.comp_id as usize) else { continue };
            if comp.status() == Some(&ICalendarStatus::Cancelled) {
                continue;
            }
            let end = match event.end {
                TimeOrDelta::Time(t) => t,
                TimeOrDelta::Delta(d) => event.start + d,
            };
            if let Some(item) = item(&uid, comp, event.start, end).filter(|i| overlaps(i, from, to)) {
                out.push(item);
            }
        }
    }
}

/// The library repeats an event in the zone named beside its start, and a start in UTC ("...Z") names none: taken for
/// a floating time, each repetition landed hours away from the first one.
fn zone_of(group: &[ICalendarComponent]) -> Tz {
    let start =
        group.iter().find(|c| !c.is_recurrence_override()).and_then(|c| c.property(&ICalendarProperty::Dtstart));
    match start.and_then(|e| e.values.first()) {
        Some(ICalendarValue::PartialDateTime(dt)) if dt.to_date_time().is_some_and(|t| t.offset.is_some()) => Tz::UTC,
        _ => Tz::Floating,
    }
}

/// How many repetitions reach the end of the window: a daily rule needs one per day since it began.
fn steps(group: &[ICalendarComponent], to: DateTime<Utc>) -> usize {
    let first = group.iter().filter_map(|c| date_of(c, &ICalendarProperty::Dtstart)).min();
    let days = first.map_or(0, |d| (to.date_naive() - d).num_days().max(0) as usize);
    (days + 32).min(MAX_RULES)
}

fn date_of(comp: &ICalendarComponent, prop: &ICalendarProperty) -> Option<NaiveDate> {
    match comp.property(prop)?.values.first()? {
        ICalendarValue::PartialDateTime(dt) => dt.to_date_time().map(|t| t.date_time.date()),
        _ => None,
    }
}

fn has_time(comp: &ICalendarComponent) -> bool {
    match comp.property(&ICalendarProperty::Dtstart).and_then(|e| e.values.first()) {
        Some(ICalendarValue::PartialDateTime(dt)) => dt.has_time(),
        _ => true,
    }
}

/// A time with no zone means "wherever you are", so this computer's own.
fn local(t: &DateTime<Tz>) -> Option<DateTime<Local>> {
    if t.timezone().is_floating() {
        Local.from_local_datetime(&t.naive_local()).earliest()
    } else {
        Some(t.with_timezone(&Local))
    }
}

fn item(uid: &str, comp: &ICalendarComponent, start: DateTime<Tz>, end: DateTime<Tz>) -> Option<AgendaItem> {
    let text = |prop: &ICalendarProperty, max: usize| {
        comp.property(prop)
            .and_then(|e| e.values.first())
            .and_then(|v| v.as_text())
            .map_or_else(String::new, |t| plain_text(t, max))
    };
    let raw = |prop: &ICalendarProperty| comp.property(prop).and_then(|e| e.values.first()).and_then(|v| v.as_text());
    let all_day = !has_time(comp);
    let (start, end) = if all_day {
        let first = start.naive_local().date();
        let last = end.naive_local().date().max(first.succ_opt()?);
        (first.to_string(), last.to_string())
    } else {
        (local(&start)?.to_rfc3339(), local(&end)?.to_rfc3339())
    };
    let title = text(&ICalendarProperty::Summary, TEXT_CHARS);
    let (description, place) = (raw(&ICalendarProperty::Description), raw(&ICalendarProperty::Location));
    Some(AgendaItem {
        id: format!("{uid}@{start}"),
        title: if title.is_empty() { crate::lang::tr("(sem título)", "(no title)").into() } else { title },
        all_day,
        start,
        end,
        location: text(&ICalendarProperty::Location, TEXT_CHARS),
        meet: crate::calendar::meet::meet_link(
            None,
            &[],
            &[description.unwrap_or_default(), place.unwrap_or_default()],
        ),
        description: text(&ICalendarProperty::Description, DESCRIPTION_CHARS),
        ..Default::default()
    })
}

fn midnight(day: &str) -> Option<i64> {
    let day: NaiveDate = day.parse().ok()?;
    // A day may start at 1 a.m. where the clock jumps at midnight.
    (0..3)
        .find_map(|h| Local.with_ymd_and_hms(day.year(), day.month(), day.day(), h, 0, 0).earliest())
        .map(|t| t.timestamp_millis())
}

fn at(when: &str) -> Option<i64> {
    DateTime::parse_from_rfc3339(when).ok().map(|t| t.timestamp_millis()).or_else(|| midnight(when))
}

pub fn start_ms(item: &AgendaItem) -> i64 {
    at(&item.start).unwrap_or(i64::MAX)
}

/// Google's own rule for `timeMin` and `timeMax`: what ends after one and starts before the other.
pub fn overlaps(item: &AgendaItem, from: DateTime<Utc>, to: DateTime<Utc>) -> bool {
    let start = start_ms(item);
    let end = at(&item.end).unwrap_or(start).max(start + Duration::milliseconds(1).num_milliseconds());
    start < to.timestamp_millis() && end > from.timestamp_millis()
}

#[cfg(test)]
#[path = "ics_tests.rs"]
mod tests;
