//! Who has a birthday on a day, and the alert that says so.
use chrono::{Datelike, NaiveDate};
use serde::{Deserialize, Serialize};

use super::{Birthday, Contact};
use crate::calendar::AgendaItem;
use crate::notification::BIRTHDAY_PREFIX;

/// The alert lists people; past this it would be a page.
const MAX_PEOPLE: usize = 20;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Moment {
    Today,
    Eve,
}

/// Whoever has the birthday, with only what the alert shows.
#[derive(Debug, Clone, Default, PartialEq, Serialize, Deserialize)]
pub struct BirthdayPerson {
    pub name: String,
    pub nickname: String,
    pub phones: Vec<String>,
    pub photo: String,
    /// The age being turned; `None` when Google has no year or it makes no sense.
    pub age: Option<u16>,
}

/// A 29 February birthday is kept on the 28th when the year has no 29th, as in the Contacts tab.
fn falls_on(b: Birthday, date: NaiveDate) -> bool {
    let day = if (b.month, b.day) == (2, 29) && !date.leap_year() { 28 } else { b.day };
    (u32::from(b.month), u32::from(day)) == (date.month(), date.day())
}

pub(crate) fn people_on(contacts: &[Contact], date: NaiveDate) -> Vec<BirthdayPerson> {
    let mut out: Vec<BirthdayPerson> = contacts
        .iter()
        .filter_map(|c| {
            let b = c.birthday.filter(|b| falls_on(*b, date))?;
            let age = b.year.map(|y| date.year() - i32::from(y)).filter(|a| (1..130).contains(a));
            Some(BirthdayPerson {
                name: c.name.clone(),
                nickname: c.nickname.clone(),
                phones: c.phones.clone(),
                photo: c.photo.clone(),
                age: age.and_then(|a| u16::try_from(a).ok()),
            })
        })
        .collect();
    out.sort_by_key(|p| p.name.to_lowercase());
    out
}

fn years(age: u16, en: bool) -> String {
    match (en, age) {
        (true, _) => format!("turns {age}"),
        (false, 1) => "faz 1 ano".into(),
        (false, _) => format!("faz {age} anos"),
    }
}

/// `None` when nobody has a birthday: a day without one does not need an alert.
pub fn event(moment: Moment, now: NaiveDate, contacts: &[Contact], en: bool) -> Option<AgendaItem> {
    let (tag, date) = match moment {
        Moment::Today => ("today", now),
        Moment::Eve => ("eve", now.succ_opt()?),
    };
    let mut people = people_on(contacts, date);
    let when = match (moment, en) {
        (Moment::Today, false) => "hoje",
        (Moment::Eve, false) => "amanhã",
        (Moment::Today, true) => "today",
        (Moment::Eve, true) => "tomorrow",
    };
    let (title, description) = match people.as_slice() {
        [] => return None,
        [one] => {
            let title = if en {
                format!("Birthday {when}: {}", one.name)
            } else {
                format!("Aniversário {when}: {}", one.name)
            };
            (title, one.age.map(|a| years(a, en)).unwrap_or_default())
        }
        many => {
            let line = |p: &BirthdayPerson| match p.age {
                Some(a) => format!("{} ({})", p.name, years(a, en)),
                None => p.name.clone(),
            };
            let n = many.len();
            let title = if en { format!("{n} birthdays {when}") } else { format!("{n} aniversários {when}") };
            (title, many.iter().take(MAX_PEOPLE).map(line).collect::<Vec<_>>().join("\n"))
        }
    };
    people.truncate(MAX_PEOPLE);
    let id = format!("{BIRTHDAY_PREFIX}{tag}:{date}");
    Some(AgendaItem { id, title, description, tag: tag.into(), people, ..Default::default() })
}

#[cfg(test)]
#[path = "birthday_tests.rs"]
mod tests;
