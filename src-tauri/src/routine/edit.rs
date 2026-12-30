use super::draft::{apply, invalid, Draft, Step};
use super::{instance, instance_id};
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

/// Past instances stay as they were lived; this only stops the last one from creating days from `today` on.
fn close_past(d: &mut VaultData, series: &str, today: &str, now: i64) {
    if let Some(last) = last_before(d, series, today) {
        if last.until.as_deref().is_none_or(|end| today < end) {
            last.until = Some(today.to_string());
            last.updated_at = next_version(last.updated_at, now);
        }
    }
}

/// Days an earlier change of rule took out and the new rule wants again. A day deleted by hand stays deleted: the old
/// rule already covered it.
fn revive(d: &mut VaultData, old: &Task, new: &Task, series: &str, today: &str, now: i64) {
    let prefix = instance_id(series, "");
    let gone: Vec<(String, i64)> = d.deleted.iter().map(|(id, at)| (id.clone(), *at)).collect();
    for (id, at) in gone {
        let Some(day) = id.strip_prefix(&prefix).filter(|day| *day >= today) else { continue };
        if new.rule().applies_on(day) && !old.rule().applies_on(day) {
            d.deleted.remove(&id);
            // Past the tombstone, which another machine may still hold.
            d.tasks.push(Task { updated_at: next_version(at, now), ..instance(new, series, day, now) });
        }
    }
}

/// Skipping a day in Tarefas deletes its task; when that was the newest one, the next takes over what it knew.
pub fn keep_going(d: &mut VaultData, id: &str, now: i64) {
    let Some(t) = d.tasks.iter().find(|t| t.id == id).cloned() else { return };
    let Some(series) = t.series.clone().filter(|_| !t.rule().is_none() && t.until.is_none()) else { return };
    if d.tasks.iter().any(|o| in_series(o, &series) && o.day > t.day) {
        return;
    }
    let after = t.rule().days_from(&t.day).find(|day| *day > t.day);
    if let Some(after) = after {
        ensure_next(d, &t, &series, &after, now);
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

/// A repeat or a time changed on one instance in Tarefas goes on from there. The Planner may have created the next days
/// already, each with the old rule: left alone, they would bring a repeat that was switched off back to life.
pub fn follow(d: &mut VaultData, old: &Task, now: i64) {
    let Some(new) = d.tasks.iter().find(|t| t.id == old.id).cloned() else { return };
    let Some(series) = old.series.as_deref() else { return };
    let stopped = new.rule().is_none();
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day > old.day && !touched(t)) {
        t.reminder_time.clone_from(&new.reminder_time);
        (t.repeat, t.extended_repeat) = (new.repeat, new.extended_repeat.clone());
        t.updated_at = next_version(t.updated_at, now);
    }
    let keep = |t: &Task| t.id == old.id || (!t.rule().is_none() && t.rule().applies_on(&t.day));
    drop_untouched(d, series, &old.day, now, keep);
    if stopped {
        close_past(d, series, &old.day, now);
        for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.rule().is_none()) {
            (t.series, t.updated_at) = (None, next_version(t.updated_at, now));
        }
    } else {
        revive(d, old, &new, series, &old.day, now);
    }
}

/// Steps the routine has now, for whoever keeps something else by step id.
pub fn step_ids(d: &VaultData, series: &str, today: &str) -> Vec<String> {
    template_of(d, series, today).map(|t| t.subtasks.into_iter().map(|s| s.id).collect()).unwrap_or_default()
}

pub fn create(d: &mut VaultData, series: &str, draft: &Draft, today: &str, now: i64) -> Result<()> {
    let mut t = Task { id: series.to_string(), created_at: now, ..Default::default() };
    apply(&mut t, draft, now)?;
    let Some(day) = t.rule().days_from(today).next() else {
        return invalid("data inválida, use YYYY-MM-DD", "invalid date, use YYYY-MM-DD");
    };
    t.day = day;
    d.tasks.push(t);
    Ok(())
}

/// Changes the routine from `today` on: past days keep the title, the steps and the rule they had.
pub fn save(d: &mut VaultData, series: &str, draft: &Draft, today: &str, now: i64) -> Result<()> {
    let old = template_of(d, series, today)?;
    let mut next = old.clone();
    apply(&mut next, draft, now)?;
    // Ids given to new steps here are the ones every instance gets.
    let steps =
        next.subtasks.iter().map(|s| Step { id: Some(s.id.clone()), title: s.title.clone(), action: None }).collect();
    let draft = Draft { steps, ..draft.clone() };
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= today) {
        apply(t, &draft, now)?;
    }
    close_past(d, series, today, now);
    drop_untouched(d, series, today, now, |t| t.rule().applies_on(&t.day));
    revive(d, &old, &next, series, today, now);
    ensure_next(d, &next, series, today, now);
    Ok(())
}

/// Checks one step, or the whole routine when `step` is missing. The last step closes it; reopening it clears the steps.
pub fn check(d: &mut VaultData, id: &str, step: Option<&str>, done: bool, now: i64) -> Result<()> {
    let t = d.tasks.iter_mut().find(|t| t.id == id).ok_or_else(not_found)?;
    match step {
        Some(step) => {
            t.subtasks.iter_mut().find(|s| s.id == step).ok_or_else(not_found)?.done = done;
            // Closed early in Tarefas stays closed: only unchecking a step reopens it.
            t.done = done && (t.done || t.subtasks.iter().all(|s| s.done));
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

/// The next instance carries the pause; the days before it keep what they were, missed ones included.
pub fn pause(d: &mut VaultData, series: &str, paused: bool, today: &str, now: i64) -> Result<()> {
    let next = Task { paused, ..template_of(d, series, today)? };
    close_past(d, series, today, now);
    ensure_next(d, &next, series, today, now);
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= today) {
        t.paused = paused;
        t.updated_at = next_version(t.updated_at, now);
    }
    Ok(())
}

/// Stops the series and clears what was ahead; days already lived stay in the vault as plain tasks.
pub fn end(d: &mut VaultData, series: &str, today: &str, now: i64) -> Result<()> {
    template_of(d, series, today)?;
    close_past(d, series, today, now);
    drop_untouched(d, series, today, now, |_| false);
    for t in d.tasks.iter_mut().filter(|t| in_series(t, series) && t.day.as_str() >= today) {
        (t.repeat, t.extended_repeat, t.paused, t.series) = (None, None, false, None);
        t.updated_at = next_version(t.updated_at, now);
    }
    Ok(())
}

#[cfg(test)]
#[path = "edit_tests.rs"]
mod tests;
