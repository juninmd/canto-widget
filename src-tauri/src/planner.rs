use serde::Serialize;
use tauri::State;

use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::model::{next_version, now_ms, Task, VaultData};
use crate::vault::AppState;

/// The planner paints a week at a time; a wider range is refused before touching the vault.
pub const MAX_RANGE_DAYS: i64 = 31;

#[derive(Debug, Serialize, PartialEq)]
pub struct DayTasks {
    pub day: String,
    pub tasks: Vec<Task>,
}

fn parse_day(day: &str) -> Option<(i64, u32, u32)> {
    let b = day.as_bytes();
    if b.len() != 10 || b[4] != b'-' || b[7] != b'-' {
        return None;
    }
    if !b.iter().enumerate().all(|(i, c)| if i == 4 || i == 7 { *c == b'-' } else { c.is_ascii_digit() }) {
        return None;
    }
    let y: i64 = day[0..4].parse().ok()?;
    let m: u32 = day[5..7].parse().ok()?;
    let d: u32 = day[8..10].parse().ok()?;
    let leap = y % 4 == 0 && (y % 100 != 0 || y % 400 == 0);
    let max = match m {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if leap => 29,
        2 => 28,
        _ => return None,
    };
    (1..=max).contains(&d).then_some((y, m, d))
}

fn validate_day(day: &str) -> Result<(i64, u32, u32)> {
    parse_day(day)
        .ok_or_else(|| AppError::Config(tr("data inválida, use YYYY-MM-DD", "invalid date, use YYYY-MM-DD").into()))
}

/// Days since 1970-01-01 for a civil date (Howard Hinnant's algorithm).
fn days_from_civil(y: i64, m: u32, d: u32) -> i64 {
    let y = if m <= 2 { y - 1 } else { y };
    let era = y.div_euclid(400);
    let yoe = y - era * 400;
    let mp = (m as i64 + 9) % 12;
    let doy = (153 * mp + 2) / 5 + d as i64 - 1;
    let doe = yoe * 365 + yoe / 4 - yoe / 100 + doy;
    era * 146_097 + doe - 719_468
}

fn civil_from_days(days: i64) -> String {
    let z = days + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z - era * 146_097;
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let y = yoe + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = mp + if mp < 10 { 3 } else { -9 };
    let y = y + if m <= 2 { 1 } else { 0 };
    format!("{y:04}-{m:02}-{d:02}")
}

fn range_days(from_day: &str, to_day: &str) -> Result<Vec<String>> {
    let (fy, fm, fd) = validate_day(from_day)?;
    let (ty, tm, td) = validate_day(to_day)?;
    let from = days_from_civil(fy, fm, fd);
    let to = days_from_civil(ty, tm, td);
    if to < from {
        return Err(AppError::Config(
            tr(
                "intervalo inválido: o dia final vem antes do inicial",
                "invalid range: the last day comes before the first",
            )
            .into(),
        ));
    }
    let count = to - from + 1;
    if count > MAX_RANGE_DAYS {
        return Err(AppError::Config(format!(
            "{} {MAX_RANGE_DAYS} {}",
            tr("intervalo máximo de", "maximum range of"),
            tr("dias", "days")
        )));
    }
    Ok((0..count).map(|offset| civil_from_days(from + offset)).collect())
}

fn sort_day(tasks: &mut [Task]) {
    tasks.sort_by_key(|t| (t.done, t.order.unwrap_or(t.created_at), t.created_at, t.id.clone()));
}

/// Groups every task of the range by day, in day order, without touching the vault.
fn group_tasks(tasks: &[Task], days: &[String]) -> Vec<DayTasks> {
    days.iter()
        .map(|day| {
            let mut list: Vec<Task> = tasks.iter().filter(|t| t.day == *day && !t.hidden()).cloned().collect();
            sort_day(&mut list);
            DayTasks { day: day.clone(), tasks: list }
        })
        .collect()
}

/// Range with recurring instances materialized once per day, returning the grouped days and whether anything was added.
fn range_with_instances(data: &mut VaultData, from_day: &str, to_day: &str, now: i64) -> Result<(Vec<DayTasks>, bool)> {
    let days = range_days(from_day, to_day)?;
    let mut created = false;
    for day in &days {
        if crate::routine::materialize(data, day, now) > 0 {
            created = true;
        }
    }
    Ok((group_tasks(&data.tasks, &days), created))
}

/// A series still repeats while the task has a rule or its template with that id still has one.
pub fn series_is_active(data: &VaultData, t: &Task) -> bool {
    let live = |o: &Task| o.until.is_none() && (o.repeat.is_some() || o.extended_repeat.is_some());
    t.repeat.is_some()
        || t.extended_repeat.is_some()
        || t.series.as_deref().is_some_and(|s| data.tasks.iter().any(|o| o.id == s && live(o)))
}

/// Brings open tasks from earlier days to `day`, skipping live series that get their own instance.
pub fn carry_over(data: &mut VaultData, day: &str, now: i64) -> usize {
    let active: Vec<bool> = data.tasks.iter().map(|t| series_is_active(data, t)).collect();
    let mut moved = 0;
    for (t, active) in data.tasks.iter_mut().zip(active) {
        if !t.done && t.day.as_str() < day && !active {
            t.day = day.to_string();
            t.updated_at = next_version(t.updated_at, now);
            moved += 1;
        }
    }
    moved
}

/// Moves one plain task to `day`, appending it to the target day's order. Recurring series stay untouched.
fn move_task(data: &mut VaultData, id: &str, day: &str, now: i64) -> Result<bool> {
    validate_day(day)?;
    let Some(index) = data.tasks.iter().position(|t| t.id == id) else {
        return Err(AppError::Config(tr("tarefa não encontrada", "task not found").into()));
    };
    let task = &data.tasks[index];
    if series_is_active(data, task) {
        return Err(AppError::Config(
            tr(
                "tarefas de série recorrente não podem ser movidas de dia",
                "tasks in a repeating series cannot be moved to another day",
            )
            .into(),
        ));
    }
    if task.day == day {
        return Ok(false);
    }
    let next_order = data
        .tasks
        .iter()
        .filter(|t| t.day == day && t.id != id)
        .map(|t| t.order.unwrap_or(t.created_at))
        .max()
        .map_or(0, |last| last.saturating_add(1));
    let task = &mut data.tasks[index];
    task.day = day.to_string();
    task.order = Some(next_order);
    task.updated_at = next_version(task.updated_at, now);
    Ok(true)
}

#[tauri::command(async)]
pub fn tasks_range(state: State<'_, AppState>, from_day: String, to_day: String) -> Result<Vec<DayTasks>> {
    range_days(&from_day, &to_day)?;
    state.touch();
    state.in_background(|d| match range_with_instances(d, &from_day, &to_day, now_ms()) {
        Ok((groups, created)) => (Ok(groups), created),
        Err(e) => (Err(e), false),
    })?
}

#[tauri::command(async)]
pub fn task_move_day(state: State<'_, AppState>, id: String, day: String) -> Result<()> {
    validate_day(&day)?;
    state.touch();
    state.in_background(|d| match move_task(d, &id, &day, now_ms()) {
        Ok(changed) => (Ok(()), changed),
        Err(e) => (Err(e), false),
    })?
}

#[cfg(test)]
#[path = "planner_tests.rs"]
mod tests;
