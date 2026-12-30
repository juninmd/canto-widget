use tauri::State;

use crate::error::{AppError, Result};
use crate::model::{next_version, now_ms, ExtendedRepeat, Repeat, Task, VaultData};
use crate::vault::AppState;

/// "HH:MM" 24h. Anything else is rejected before reaching the vault.
pub fn validate_time(time: &str) -> Result<String> {
    let b = time.as_bytes();
    let ok = b.len() == 5
        && b[2] == b':'
        && [0, 1, 3, 4].iter().all(|&i| b[i].is_ascii_digit())
        && matches!((time[..2].parse::<u8>(), time[3..].parse::<u8>()), (Ok(h), Ok(m)) if h < 24 && m < 60);
    if !ok {
        return Err(AppError::Config(crate::lang::tr("horário inválido, use HH:MM", "invalid time, use HH:MM").into()));
    }
    Ok(time.to_string())
}

fn sync_series(t: &mut Task) {
    // An instance keeps its series until `edit::follow` closes the past, or materialization would revive it.
    let template = t.series.as_deref() == Some(t.id.as_str());
    if t.repeat.is_none() && t.extended_repeat.is_none() {
        if t.series.is_none() || template {
            t.series = None;
        }
    } else if t.series.is_none() {
        t.series = Some(t.id.clone());
    }
}

pub fn set_schedule(t: &mut Task, time: Option<String>, repeat: Option<Repeat>, now: i64) -> Result<()> {
    if let Some(Repeat::Weekly { weekday }) = repeat {
        if weekday > 6 {
            return Err(AppError::Config(crate::lang::tr("dia da semana inválido", "invalid weekday").into()));
        }
    }
    t.reminder_time = time.filter(|h| !h.is_empty()).map(|h| validate_time(&h)).transpose()?;
    t.repeat = repeat;
    // The two recurrence kinds are mutually exclusive: picking one clears the other.
    if repeat.is_some() {
        t.extended_repeat = None;
    }
    sync_series(t);
    t.updated_at = next_version(t.updated_at, now);
    Ok(())
}

fn validate_extended(repeat: &ExtendedRepeat) -> Result<()> {
    match repeat {
        ExtendedRepeat::Monthly { day } if !(1..=31).contains(day) => {
            Err(AppError::Config(crate::lang::tr("dia do mês inválido", "invalid day of month").into()))
        }
        ExtendedRepeat::SpecificDays { days } if days.is_empty() || days.iter().any(|d| *d > 6) => {
            Err(AppError::Config(crate::lang::tr("dias da semana inválidos", "invalid weekdays").into()))
        }
        _ => Ok(()),
    }
}

pub fn set_extended_repeat(t: &mut Task, repeat: Option<ExtendedRepeat>, now: i64) -> Result<()> {
    if let Some(r) = &repeat {
        validate_extended(r)?;
    }
    t.extended_repeat = repeat;
    if t.extended_repeat.is_some() {
        t.repeat = None;
    }
    sync_series(t);
    t.updated_at = next_version(t.updated_at, now);
    Ok(())
}

/// Changes one task and the days of its series that already exist after it. An edit of a day gone by stays in that day.
pub fn reschedule(
    d: &mut VaultData,
    id: &str,
    today: &str,
    change: impl FnOnce(&mut Task) -> Result<()>,
) -> Result<()> {
    let t = d.tasks.iter_mut().find(|t| t.id == id).ok_or(AppError::NotFound)?;
    let old = t.clone();
    change(t)?;
    if old.day.as_str() >= today {
        super::edit::follow(d, &old, now_ms());
    }
    Ok(())
}

fn local_today() -> String {
    super::rule::format_day(chrono::Local::now().date_naive())
}

#[tauri::command(async)]
pub fn task_set_extended_repeat(state: State<'_, AppState>, id: String, repeat: Option<ExtendedRepeat>) -> Result<()> {
    state.mutate(|d| reschedule(d, &id, &local_today(), |t| set_extended_repeat(t, repeat, now_ms())))?
}

#[tauri::command(async)]
pub fn task_set_schedule(
    state: State<'_, AppState>,
    id: String,
    time: Option<String>,
    repeat: Option<Repeat>,
) -> Result<()> {
    state.mutate(|d| reschedule(d, &id, &local_today(), |t| set_schedule(t, time, repeat, now_ms())))?
}

#[cfg(test)]
#[path = "schedule_tests.rs"]
mod tests;
