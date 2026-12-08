//! Google Tasks: the default list's open tasks, adding one from the quick capture and checking one off.
use serde::{Deserialize, Serialize};

use crate::error::{AppError, Result};
use crate::google::api::{check_id, client, send};

const API: &str = "https://tasks.googleapis.com/tasks/v1/lists/@default/tasks";
/// Google's own limit for a task title.
const TITLE_MAX: usize = 1024;
/// Google's own limit for a task's notes.
const NOTES_MAX: usize = 8192;
/// Pages of 100 followed in one read, so a runaway token chain cannot loop.
const MAX_PAGES: usize = 5;

#[derive(Debug, Clone, Default, Serialize, PartialEq)]
pub struct GTask {
    pub id: String,
    pub title: String,
    /// `YYYY-MM-DD`, or empty without a due date (Google keeps only the day).
    pub due: String,
    /// The task's notes in full (Google caps them at 8192 characters), empty without any.
    pub notes: String,
}

#[derive(Deserialize)]
struct TaskList {
    #[serde(default)]
    items: Vec<RawTask>,
    #[serde(default, rename = "nextPageToken")]
    next_page_token: Option<String>,
}

#[derive(Deserialize)]
pub(crate) struct RawTask {
    id: String,
    #[serde(default)]
    title: String,
    #[serde(default)]
    due: String,
    #[serde(default)]
    notes: String,
    #[serde(default)]
    status: String,
}

/// Completed tasks and Google's blank placeholders stay out.
pub(crate) fn open_tasks(raw: Vec<RawTask>) -> Vec<GTask> {
    raw.into_iter()
        .filter(|t| t.status != "completed" && !t.title.trim().is_empty())
        .map(|t| GTask { due: t.due.get(..10).unwrap_or("").to_string(), id: t.id, title: t.title, notes: t.notes })
        .collect()
}

pub fn clean_title(title: &str) -> Result<String> {
    let title = title.trim();
    if title.is_empty() || title.chars().count() > TITLE_MAX {
        return Err(AppError::Config(crate::lang::tr("título de tarefa inválido", "invalid task title").into()));
    }
    Ok(title.to_string())
}

/// Notes keep their line breaks; blank ones become empty, which clears them on Google's side.
pub fn clean_notes(notes: &str) -> Result<String> {
    let notes = notes.trim();
    if notes.chars().count() > NOTES_MAX {
        return Err(AppError::Config(crate::lang::tr("notas longas demais", "notes are too long").into()));
    }
    Ok(notes.to_string())
}

pub fn list(token: &str) -> Result<Vec<GTask>> {
    let query = [("showCompleted", "false"), ("showHidden", "false"), ("maxResults", "100")];
    let mut raw = Vec::new();
    let mut page: Option<String> = None;
    for _ in 0..MAX_PAGES {
        let mut req = client()?.get(API).bearer_auth(token).query(&query);
        if let Some(t) = &page {
            req = req.query(&[("pageToken", t.as_str())]);
        }
        let list: TaskList = send("tasks", req)?;
        raw.extend(list.items);
        page = list.next_page_token.filter(|t| !t.is_empty());
        if page.is_none() {
            break;
        }
    }
    Ok(open_tasks(raw))
}

pub fn add(token: &str, title: &str, notes: &str) -> Result<GTask> {
    let body = serde_json::json!({ "title": clean_title(title)?, "notes": clean_notes(notes)? });
    let raw: RawTask = send("tasks", client()?.post(API).bearer_auth(token).json(&body))?;
    Ok(GTask { due: String::new(), id: raw.id, title: raw.title, notes: raw.notes })
}

/// Rewrites the title and notes of one task; the due day and the status stay as they are.
pub fn update(token: &str, id: &str, title: &str, notes: &str) -> Result<GTask> {
    check_id(id)?;
    let body = serde_json::json!({ "title": clean_title(title)?, "notes": clean_notes(notes)? });
    let raw: RawTask = send("tasks", client()?.patch(format!("{API}/{id}")).bearer_auth(token).json(&body))?;
    Ok(GTask { due: raw.due.get(..10).unwrap_or("").to_string(), id: raw.id, title: raw.title, notes: raw.notes })
}

pub fn complete(token: &str, id: &str) -> Result<()> {
    check_id(id)?;
    let body = serde_json::json!({ "status": "completed" });
    let _: serde::de::IgnoredAny =
        send("tasks", client()?.patch(format!("{API}/{id}")).bearer_auth(token).json(&body))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_page_carries_the_token_of_the_next_one() {
        let list: TaskList = serde_json::from_str(r#"{"items": [], "nextPageToken": "abc"}"#).unwrap();
        assert_eq!(list.next_page_token.as_deref(), Some("abc"));
        let last: TaskList = serde_json::from_str(r#"{"items": []}"#).unwrap();
        assert!(last.next_page_token.is_none());
    }

    #[test]
    fn only_open_named_tasks_are_listed_with_the_due_day() {
        let list: TaskList = serde_json::from_str(
            r#"{"items": [
                {"id": "a", "title": "Renovar seguro", "due": "2026-10-20T00:00:00.000Z", "status": "needsAction"},
                {"id": "b", "title": "Feita", "status": "completed"},
                {"id": "c", "title": "  ", "status": "needsAction"},
                {"id": "d", "title": "Sem data", "status": "needsAction"}
            ]}"#,
        )
        .unwrap();
        let tasks = open_tasks(list.items);
        assert_eq!(tasks.len(), 2);
        assert_eq!(
            tasks[0],
            GTask { id: "a".into(), title: "Renovar seguro".into(), due: "2026-10-20".into(), notes: String::new() }
        );
        assert_eq!(tasks[1].due, "");
    }

    #[test]
    fn the_notes_arrive_whole_with_their_line_breaks() {
        let long = format!("linha 1\nlinha 2\n{}", "x".repeat(6000));
        let json = serde_json::json!({"items": [{"id": "a", "title": "T", "notes": long, "status": "needsAction"}]});
        let list: TaskList = serde_json::from_value(json).unwrap();
        assert_eq!(open_tasks(list.items)[0].notes, long);
    }

    #[test]
    fn a_title_is_trimmed_and_bounded() {
        assert_eq!(clean_title("  Comprar presente  ").unwrap(), "Comprar presente");
        assert!(clean_title("   ").is_err());
        assert!(clean_title(&"x".repeat(TITLE_MAX + 1)).is_err());
    }

    #[test]
    fn completing_refuses_an_id_that_could_reach_another_path() {
        assert!(complete("token", "a/../b").is_err());
    }

    #[test]
    fn notes_are_trimmed_but_keep_inner_line_breaks_and_are_bounded() {
        assert_eq!(clean_notes("  a\n\nb \n").unwrap(), "a\n\nb");
        assert_eq!(clean_notes("   ").unwrap(), "");
        assert!(clean_notes(&"x".repeat(NOTES_MAX + 1)).is_err());
    }

    #[test]
    fn updating_refuses_an_id_that_could_reach_another_path_or_an_empty_title() {
        assert!(update("token", "a/../b", "T", "").is_err());
        assert!(update("token", "a", "  ", "").is_err());
    }
}
