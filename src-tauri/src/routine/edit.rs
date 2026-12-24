use super::draft::{apply, invalid, Draft, Step};
use super::instance;
use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::model::{next_version, Task, VaultData};

pub fn not_found() -> AppError {
    AppError::Config(tr("rotina não encontrada", "routine not found").into())
}

fn in_series(t: &Task, series: &str) -> bool {
    t.series.as_deref() == Some(series)
}

/// What the routine is now: its next instance from `today` on, or the last one there was.
pub fn template<'a>(tasks: impl Iterator<Item = &'a Task> + Clone, today: &str) -> Option<&'a Task> {
    let next = tasks.clone().filter(|t| t.day.as_str() >= today).min_by(|a, b| a.day.cmp(&b.day));
    next.or_else(|| tasks.max_by(|a, b| a.day.cmp(&b.day)))
}

fn template_of(d: &VaultData, series: &str, today: &str) -> Result<Task> {
    template(d.tasks.iter().filter(|t| in_series(t, series)), today).cloned().ok_or_else(not_found)
}

fn touched(t: &Task) -> bool {
    t.done || t.tracked_secs > 0 || t.subtasks.iter().any(|s| s.done)
}

fn last_before<'a>(d: &'a mut VaultData, series: &str, today: &str) -> Option<&'a mut Task> {
    d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() < today).max_by(|a, b| a.day.cmp(&b.day))
}

/// The first day from `today` on must exist with the current content: later days copy the instance before them.
fn ensure_next(d: &mut VaultData, template: &Task, series: &str, today: &str, now: i64) {
    let next = template
        .rule()
        .days_from(today)
        .map(|day| instance(template, series, &day, now))
        .find(|t| !d.deleted.contains_key(&t.id));
    if let Some(next) = next {
        if !d.tasks.iter().any(|t| in_series(t, series) && t.day == next.day) {
            d.tasks.push(next);
        }
    }
}

/// Untouched instances from `today` on that `keep` refuses; a tombstone stops a synced machine from bringing them back.
fn drop_untouched(d: &mut VaultData, series: &str, today: &str, now: i64, keep: impl Fn(&Task) -> bool) {
    let gone: Vec<String> = d
        .tasks
        .iter()
        .filter(|t| in_series(t, series) && t.day.as_str() >= today && !touched(t) && !keep(t))
        .map(|t| t.id.clone())
        .collect();
    gone.iter().for_each(|id| d.tombstone(id, now));
}

/// Steps the routine has now, for whoever keeps something else by step id.
pub fn step_ids(d: &VaultData, series: &str, today: &str) -> Vec<String> {
    template_of(d, series, today).map(|t| t.subtasks.into_iter().map(|s| s.id).collect()).unwrap_or_default()
}

fn create(d: &mut VaultData, draft: &Draft, today: &str, now: i64) -> Result<String> {
    let mut t = Task { id: new_id(), created_at: now, ..Default::default() };
    apply(&mut t, draft, now)?;
    let Some(day) = t.rule().days_from(today).next() else {
        return invalid("data inválida, use YYYY-MM-DD", "invalid date, use YYYY-MM-DD");
    };
    t.day = day;
    let series = t.id.clone();
    d.tasks.push(t);
    Ok(series)
}

/// Creates the routine, or changes it from `today` on: past days keep the title and the steps they had.
/// Returns its series.
pub fn save(d: &mut VaultData, series: Option<&str>, draft: &Draft, today: &str, now: i64) -> Result<String> {
    let Some(series) = series else { return create(d, draft, today, now) };
    let mut next = template_of(d, series, today)?;
    apply(&mut next, draft, now)?;
    // Ids given to new steps here are the ones every instance gets.
    let steps =
        next.subtasks.iter().map(|s| Step { id: Some(s.id.clone()), title: s.title.clone(), action: None }).collect();
    let draft = Draft { steps, ..draft.clone() };
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= today) {
        apply(t, &draft, now)?;
    }
    // Days between the last instance and the next one still ask it for the rule.
    if let Some(last) = last_before(d, series, today) {
        (last.repeat, last.extended_repeat) = (next.repeat, next.extended_repeat.clone());
        last.updated_at = next_version(last.updated_at, now);
    }
    drop_untouched(d, series, today, now, |t| t.rule().applies_on(&t.day));
    ensure_next(d, &next, series, today, now);
    Ok(series.to_string())
}

/// Checks one step, or the whole routine when `step` is missing. The last step closes it; reopening it clears the steps.
pub fn check(d: &mut VaultData, id: &str, step: Option<&str>, done: bool, now: i64) -> Result<()> {
    let t = d.tasks.iter_mut().find(|t| t.id == id).ok_or_else(not_found)?;
    match step {
        Some(step) => {
            t.subtasks.iter_mut().find(|s| s.id == step).ok_or_else(not_found)?.done = done;
            t.done = t.subtasks.iter().all(|s| s.done);
        }
        None => {
            if !done {
                t.subtasks.iter_mut().for_each(|s| s.done = false);
            }
            t.done = done;
        }
    }
    t.updated_at = next_version(t.updated_at, now);
    Ok(())
}

pub fn pause(d: &mut VaultData, series: &str, paused: bool, today: &str, now: i64) -> Result<()> {
    let mut next = template_of(d, series, today)?;
    let mark = |t: &mut Task| {
        t.paused = paused;
        t.updated_at = next_version(t.updated_at, now);
    };
    d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= today).for_each(mark);
    if paused {
        last_before(d, series, today).into_iter().for_each(mark);
    } else {
        // The last instance stays paused: it is what tells the days in between were a pause, not misses.
        next.paused = false;
        ensure_next(d, &next, series, today, now);
    }
    Ok(())
}

/// Stops the series and clears what was ahead; days already lived stay in the vault as plain tasks.
pub fn end(d: &mut VaultData, series: &str, today: &str, now: i64) -> Result<()> {
    template_of(d, series, today)?;
    drop_untouched(d, series, today, now, |_| false);
    let last = d.tasks.iter().filter(|t| in_series(t, series) && t.day.as_str() < today).map(|t| t.day.clone()).max();
    let from = last.as_deref().unwrap_or(today);
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= from) {
        (t.repeat, t.extended_repeat, t.paused) = (None, None, false);
        t.updated_at = next_version(t.updated_at, now);
    }
    Ok(())
}

#[cfg(test)]
#[path = "edit_tests.rs"]
mod tests;
