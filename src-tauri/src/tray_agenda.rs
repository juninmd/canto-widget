//! Today's agenda at the top of the tray menu: one row per event, clicking a row joins its Meet or opens it in Calendar.
//! Reads what the meeting watcher already fetched; titles live in the OS menu only while the vault is unlocked.
#![cfg(desktop)]
use tauri::menu::{IsMenuItem, Menu, MenuItem, PredefinedMenuItem};
use tauri::{AppHandle, Manager};
use time::format_description::well_known::Rfc3339;
use time::{OffsetDateTime, UtcOffset};

use crate::calendar::AgendaItem;
use crate::resilient::LockExt;

pub const ITEM_PREFIX: &str = "agenda:";
const MAX_ROWS: usize = 8;
const TITLE_CHARS: usize = 40;

#[derive(Debug, Clone, PartialEq)]
pub struct Row {
    pub id: String,
    pub label: String,
    /// Disabled rows are plain text: the "+N more" and "nothing today" notes.
    pub enabled: bool,
}

/// What is in the OS menu now, so a refresh can take it out again and skip repaints when nothing changed.
pub struct Shown {
    menu: Menu<tauri::Wry>,
    state: std::sync::Mutex<Inserted>,
}

#[derive(Default)]
struct Inserted {
    rows: Vec<Row>,
    items: Vec<MenuItem<tauri::Wry>>,
    separator: Option<PredefinedMenuItem<tauri::Wry>>,
}

impl Shown {
    pub fn new(menu: Menu<tauri::Wry>) -> Self {
        Self { menu, state: Default::default() }
    }
}

fn parse(s: &str) -> Option<OffsetDateTime> {
    OffsetDateTime::parse(s, &Rfc3339).ok()
}

/// Today's date as "YYYY-MM-DD" in the calendar's own offset (the one its timed events carry), falling back to the
/// machine's offset and then UTC, so "today" matches what the agenda tab shows.
fn today(items: &[AgendaItem], now_ms: i64) -> Option<String> {
    let offset = items
        .iter()
        .find_map(|e| parse(&e.start).map(|t| t.offset()))
        .or_else(|| UtcOffset::from_whole_seconds(chrono::Local::now().offset().local_minus_utc()).ok())
        .unwrap_or(UtcOffset::UTC);
    let now = OffsetDateTime::from_unix_timestamp(now_ms.div_euclid(1000)).ok()?.to_offset(offset);
    Some(format!("{:04}-{:02}-{:02}", now.year(), u8::from(now.month()), now.day()))
}

fn cut(text: &str, max: usize) -> String {
    if text.chars().count() <= max {
        return text.to_string();
    }
    let head: String = text.chars().take(max.saturating_sub(1)).collect();
    format!("{}…", head.trim_end())
}

fn clock(rfc3339: &str) -> &str {
    rfc3339.get(11..16).unwrap_or_default()
}

/// Today's events that have not ended and were not declined, in the API's order; all-day ones first as "Dia inteiro".
pub fn rows(items: &[AgendaItem], now_ms: i64) -> Vec<Row> {
    use crate::lang::tr;
    let Some(day) = today(items, now_ms) else { return Vec::new() };
    let mut all_day = Vec::new();
    let mut timed = Vec::new();
    for e in items.iter().filter(|e| e.response != "declined") {
        let title = cut(e.title.trim(), TITLE_CHARS);
        let meet = if e.meet.is_empty() { "" } else { "  ·  Meet" };
        if e.all_day {
            if e.start.as_str() <= day.as_str() && day.as_str() < e.end.as_str() {
                all_day.push((e, format!("{}  {title}", tr("Dia inteiro", "All day"))));
            }
        } else if let (Some(start), Some(end)) = (parse(&e.start), parse(&e.end)) {
            if e.start.get(..10).is_some_and(|d| d <= day.as_str()) && end.unix_timestamp() * 1000 > now_ms {
                let under_way = start.unix_timestamp() * 1000 <= now_ms;
                let mark = if under_way { "▸ " } else { "" };
                timed.push((e, format!("{mark}{}–{}  {title}{meet}", clock(&e.start), clock(&e.end))));
            }
        }
    }
    let mut all: Vec<Row> = all_day
        .into_iter()
        .chain(timed)
        .map(|(e, label)| Row { id: format!("{ITEM_PREFIX}{}", e.id), label, enabled: true })
        .collect();
    if all.is_empty() {
        return vec![Row {
            id: "agenda_empty".into(),
            label: tr("Sem eventos hoje", "No events today").into(),
            enabled: false,
        }];
    }
    if all.len() > MAX_ROWS {
        let more = all.len() - MAX_ROWS;
        all.truncate(MAX_ROWS);
        let label = format!("+{more} {}", tr("no Canto", "more in Canto"));
        all.push(Row { id: "agenda_more".into(), label, enabled: false });
    }
    all
}

/// Opens the clicked row: its Meet when it has one, otherwise the event in Calendar.
pub fn open(app: &AppHandle, item_id: &str) {
    let Some(event_id) = item_id.strip_prefix(ITEM_PREFIX) else { return };
    let items = app.state::<crate::calendar::meeting_cache::Upcoming>().items();
    let Some(event) = items.iter().find(|e| e.id == event_id) else { return };
    let target = if event.meet.is_empty() { &event.link } else { &event.meet };
    if let Ok(url) = crate::web_url::parse_web_url(target) {
        let _ = tauri_plugin_opener::open_url(url.as_str(), None::<&str>);
    }
}

/// Idempotent; `locked` empties the section so no title stays in the OS menu behind the lock.
pub fn refresh(app: &AppHandle, locked: bool) {
    let Some(shown) = app.try_state::<Shown>() else { return };
    let wanted = if locked {
        Vec::new()
    } else {
        rows(&app.state::<crate::calendar::meeting_cache::Upcoming>().items(), crate::model::now_ms())
    };
    let mut state = shown.state.lock_safe();
    if state.rows == wanted {
        return;
    }
    for item in state.items.drain(..) {
        let _ = shown.menu.remove(&item);
    }
    if let Some(sep) = state.separator.take() {
        let _ = shown.menu.remove(&sep);
    }
    let mut made = Vec::new();
    for row in &wanted {
        if let Ok(item) = MenuItem::with_id(app, row.id.as_str(), &row.label, row.enabled, None::<&str>) {
            made.push(item);
        }
    }
    let sep = (!made.is_empty()).then(|| PredefinedMenuItem::separator(app).ok()).flatten();
    for (at, item) in made.iter().enumerate() {
        let _ = shown.menu.insert(item as &dyn IsMenuItem<tauri::Wry>, at);
    }
    if let Some(sep) = &sep {
        let _ = shown.menu.insert(sep, made.len());
    }
    *state = Inserted { rows: wanted, items: made, separator: sep };
}

#[cfg(test)]
mod tests {
    use super::*;

    const NOW: i64 = 1_789_729_200_000; // 2026-09-18T11:00:00Z = 08:00 at -03:00

    fn timed(id: &str, title: &str, start: &str, end: &str, meet: &str) -> AgendaItem {
        AgendaItem {
            id: id.into(),
            title: title.into(),
            start: start.into(),
            end: end.into(),
            meet: meet.into(),
            ..Default::default()
        }
    }

    #[test]
    fn lists_todays_events_in_the_calendars_own_clock_and_marks_meet() {
        let items = [
            timed("a", "Daily", "2026-09-18T09:30:00-03:00", "2026-09-18T10:00:00-03:00", "https://meet.google.com/x"),
            timed("b", "Almoço", "2026-09-18T12:00:00-03:00", "2026-09-18T13:00:00-03:00", ""),
        ];
        let rows = rows(&items, NOW);
        assert_eq!(rows[0].label, "09:30–10:00  Daily  ·  Meet");
        assert_eq!(rows[1].label, "12:00–13:00  Almoço");
        assert_eq!(rows[0].id, "agenda:a");
    }

    #[test]
    fn a_late_night_event_is_still_todays_when_utc_is_already_tomorrow() {
        // 23:00 at -03:00 is 02:00 UTC of the 19th, but it belongs to the 18th the user is living.
        let now = NOW + 14 * 3_600_000; // 22:00 at -03:00
        let items = [timed("n", "Plantão", "2026-09-18T23:00:00-03:00", "2026-09-19T00:00:00-03:00", "")];
        assert_eq!(rows(&items, now).len(), 1);
        assert!(rows(&items, now)[0].enabled);
    }

    #[test]
    fn keeps_an_event_that_started_yesterday_while_it_is_still_running() {
        // 00:10 at -03:00; the event began at 23:30 the night before and runs until 00:30.
        let now = NOW - 28_200_000;
        let items = [timed("ov", "Plantão", "2026-09-17T23:30:00-03:00", "2026-09-18T00:30:00-03:00", "")];
        let rows = rows(&items, now);
        assert_eq!(rows.len(), 1);
        assert!(rows[0].label.starts_with('▸'), "under way, so marked: {}", rows[0].label);
    }

    #[test]
    fn drops_an_event_that_started_yesterday_and_already_ended() {
        let now = NOW - 28_200_000;
        let items = [timed("ov", "Plantão", "2026-09-17T23:30:00-03:00", "2026-09-18T00:05:00-03:00", "")];
        let rows = rows(&items, now);
        assert_eq!(rows.len(), 1);
        assert!(!rows[0].enabled, "only the 'no events' note is left");
    }

    #[test]
    fn skips_ended_declined_and_tomorrows_events() {
        let mut declined = timed("d", "Recusada", "2026-09-18T15:00:00-03:00", "2026-09-18T16:00:00-03:00", "");
        declined.response = "declined".into();
        let items = [
            timed("past", "Já foi", "2026-09-18T06:00:00-03:00", "2026-09-18T07:00:00-03:00", ""),
            declined,
            timed("tom", "Amanhã", "2026-09-19T09:00:00-03:00", "2026-09-19T10:00:00-03:00", ""),
        ];
        let rows = rows(&items, NOW);
        assert_eq!(rows.len(), 1);
        assert!(!rows[0].enabled, "only the 'no events' note is left");
    }

    #[test]
    fn marks_the_one_under_way_and_places_all_day_first() {
        let mut all_day = timed("ad", "Feriado", "2026-09-18", "2026-09-19", "");
        all_day.all_day = true;
        let items = [timed("now", "Review", "2026-09-18T07:30:00-03:00", "2026-09-18T08:30:00-03:00", ""), all_day];
        // the all-day event comes second in the API order; the menu still leads with it
        let rows = rows(&items[..], NOW);
        assert!(rows[0].label.ends_with("Feriado"));
        assert!(rows[1].label.starts_with('▸'));
    }

    #[test]
    fn caps_the_list_and_counts_the_rest() {
        let items: Vec<_> = (0..11)
            .map(|i| timed(&format!("e{i}"), "Reunião", "2026-09-18T13:00:00-03:00", "2026-09-18T14:00:00-03:00", ""))
            .collect();
        let rows = rows(&items, NOW);
        assert_eq!(rows.len(), MAX_ROWS + 1);
        assert!(rows.last().is_some_and(|r| r.label.starts_with("+3") && !r.enabled));
    }

    #[test]
    fn long_titles_are_cut() {
        let items = [timed("l", &"x".repeat(100), "2026-09-18T13:00:00-03:00", "2026-09-18T14:00:00-03:00", "")];
        assert!(rows(&items, NOW)[0].label.chars().count() < 70);
    }
}
