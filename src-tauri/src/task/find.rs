use tauri::State;

use crate::error::Result;
use crate::model::Task;
use crate::text_fold::{contains, fold};
use crate::vault::AppState;

const DEFAULT_LIMIT: usize = 5;
const MAX_LIMIT: usize = 25;

fn limit_of(limit: Option<usize>) -> usize {
    limit.unwrap_or(DEFAULT_LIMIT).min(MAX_LIMIT)
}

/// Bounded lookup across every task in the vault: exact id first, then folded title matches.
pub fn find_tasks(all: &[Task], query: &str, limit: usize) -> Vec<Task> {
    let q = query.trim();
    if q.is_empty() || limit == 0 {
        return Vec::new();
    }
    let visible = all.iter().filter(|t| !t.hidden());
    let mut out: Vec<&Task> = visible.clone().filter(|t| t.id == q).take(limit).collect();
    let needle = fold(q);
    let mut titles: Vec<&Task> = visible.filter(|t| t.id != q && contains(&t.title, &needle)).collect();
    titles.sort_by(|a, b| {
        (a.day.as_str(), a.done, a.order.unwrap_or(a.created_at), a.created_at, a.id.as_str()).cmp(&(
            b.day.as_str(),
            b.done,
            b.order.unwrap_or(b.created_at),
            b.created_at,
            b.id.as_str(),
        ))
    });
    out.extend(titles.into_iter().take(limit.saturating_sub(out.len())));
    out.into_iter().cloned().collect()
}

#[tauri::command(async)]
pub fn task_find(state: State<'_, AppState>, query: String, limit: Option<usize>) -> Result<Vec<Task>> {
    let cap = limit_of(limit);
    state.read(|d| find_tasks(&d.tasks, &query, cap))
}

#[cfg(test)]
#[path = "find_tests.rs"]
mod tests;
