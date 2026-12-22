use serde::Serialize;
use tauri::State;
use tauri_plugin_dialog::DialogExt;

use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::model::{next_version, now_ms, Note, NoteLink};
use crate::text_fold::{contains, fold};
use crate::vault::AppState;

pub const PAGE_DEFAULT: usize = 50;
const PAGE_MAX: usize = 500;
pub const MAX_BODY_CHARS: usize = 100_000;
pub const MAX_TITLE_CHARS: usize = 300;

#[derive(Serialize)]
pub struct NotesPage {
    pub total: usize,
    pub items: Vec<Note>,
}

#[tauri::command(async)]
pub fn notes_search(state: State<'_, AppState>, query: String, limit: Option<usize>) -> Result<NotesPage> {
    state.read(|d| page(&d.notes, &query, limit.unwrap_or(PAGE_DEFAULT)))
}

/// Sorts references and clones only the page: the webview never receives the whole vault.
pub fn page(notes: &[Note], query: &str, limit: usize) -> NotesPage {
    let q = fold(query.trim());
    let mut hits: Vec<&Note> = notes.iter().filter(|n| q.is_empty() || note_matches(n, &q)).collect();
    hits.sort_by_key(|n| order(n));
    NotesPage { total: hits.len(), items: hits.into_iter().take(limit.clamp(1, PAGE_MAX)).cloned().collect() }
}

/// Pinned on top; within each group, most recent first.
pub fn sort(list: &mut [Note]) {
    list.sort_by_key(order);
}

fn order(n: &Note) -> std::cmp::Reverse<(bool, i64)> {
    std::cmp::Reverse((n.pinned, n.updated_at))
}

/// `before` is the stored note's (title, body) size: a note that arrived bigger via merge can still be edited, just not grown.
pub fn check_size(title: &str, body: &str, before: (usize, usize)) -> Result<()> {
    if title.chars().count() > MAX_TITLE_CHARS.max(before.0) {
        return Err(AppError::Config(format!(
            "{} {MAX_TITLE_CHARS} {}",
            crate::lang::tr("título grande demais: máximo de", "title too long: maximum of"),
            crate::lang::tr("caracteres", "characters")
        )));
    }
    if body.chars().count() > MAX_BODY_CHARS.max(before.1) {
        return Err(AppError::Config(
            crate::lang::tr(
                "card grande demais: máximo de 100 mil caracteres",
                "card too large: maximum of 100 thousand characters",
            )
            .into(),
        ));
    }
    Ok(())
}

/// `#tag` filters by the whole tag (clicking a tag); anything else searches title, body and tags.
/// `needle` comes from [`fold`]: accents and case don't matter, so "reuniao" finds "Reunião".
pub fn note_matches(n: &Note, needle: &str) -> bool {
    if let Some(tag) = needle.strip_prefix('#').filter(|t| !t.is_empty()) {
        return n.tags.iter().any(|t| fold(t) == tag);
    }
    contains(&n.title, needle) || contains(&n.body, needle) || n.tags.iter().any(|t| contains(t, needle))
}

pub fn validate_link(link: &NoteLink) -> Result<()> {
    let (NoteLink::Task { id, label } | NoteLink::Event { id, label }) = link;
    if id.trim().is_empty() || label.trim().is_empty() {
        return Err(AppError::Config(crate::lang::tr("vínculo inválido", "invalid link").into()));
    }
    Ok(())
}

/// Tags as they are stored: trimmed, lowercase, without blanks and each one once, in the order they were typed.
pub fn clean_tags(raw: impl IntoIterator<Item = String>) -> Vec<String> {
    let mut tags: Vec<String> = Vec::new();
    for tag in raw.into_iter().map(|t| t.trim().to_lowercase()) {
        if !tag.is_empty() && !tags.contains(&tag) {
            tags.push(tag);
        }
    }
    tags
}

#[tauri::command(async)]
pub fn note_save(
    state: State<'_, AppState>,
    id: Option<String>,
    title: String,
    body: String,
    tags: Vec<String>,
    link: Option<NoteLink>,
) -> Result<Note> {
    let before = state.read(|d| {
        d.notes
            .iter()
            .find(|n| id.as_deref() == Some(n.id.as_str()))
            .map_or((0, 0), |n| (n.title.chars().count(), n.body.chars().count()))
    })?;
    check_size(&title, &body, before)?;
    if let Some(l) = &link {
        validate_link(l)?;
    }
    let now = now_ms();
    let tags = clean_tags(tags);
    state.mutate(move |d| match id.and_then(|id| d.notes.iter_mut().find(|n| n.id == id)) {
        Some(n) => {
            n.title = title;
            n.body = body;
            n.tags = tags;
            n.link = link;
            n.updated_at = next_version(n.updated_at, now);
            n.clone()
        }
        None => {
            let note =
                Note { id: new_id(), title, body, tags, created_at: now, updated_at: now, link, ..Default::default() };
            d.notes.push(note.clone());
            note
        }
    })
}

#[tauri::command(async)]
pub fn note_pin(state: State<'_, AppState>, id: String) -> Result<bool> {
    state.mutate(|d| {
        let n = d.notes.iter_mut().find(|n| n.id == id).ok_or(AppError::NotFound)?;
        n.pinned = !n.pinned;
        // Fresh timestamp: pinning on one machine needs to win the merge on the other.
        n.updated_at = next_version(n.updated_at, now_ms());
        Ok(n.pinned)
    })?
}

pub fn to_markdown(n: &Note) -> String {
    let mut out = format!("# {}\n\n{}\n", n.title, n.body);
    if !n.tags.is_empty() {
        out.push_str(&format!("\n_tags: {}_\n", n.tags.join(", ")));
    }
    out
}

/// Keeps the note title recognizable as a file name across Windows/macOS/Linux; falls back when it strips to nothing.
pub fn file_stem(title: &str) -> String {
    let slug: String =
        title.trim().chars().map(|c| if c.is_alphanumeric() { c.to_ascii_lowercase() } else { '-' }).collect();
    let slug: String = slug.split('-').filter(|s| !s.is_empty()).collect::<Vec<_>>().join("-");
    let slug: String = slug.chars().take(80).collect();
    if slug.is_empty() {
        "nota".into()
    } else {
        slug
    }
}

/// The path comes from the native dialog, never from the webview: the UI doesn't choose where Rust writes.
#[tauri::command(async)]
pub fn note_export_md(app: tauri::AppHandle, state: State<'_, AppState>, id: String) -> Result<Option<String>> {
    let note = state.read(|d| d.notes.iter().find(|n| n.id == id).cloned())?.ok_or(AppError::NotFound)?;
    let Some(chosen) = app
        .dialog()
        .file()
        .add_filter("Markdown", &["md"])
        .set_file_name(format!("{}.md", file_stem(&note.title)))
        .blocking_save_file()
    else {
        return Ok(None);
    };
    write_chosen(&app, chosen, to_markdown(&note).as_bytes()).map(Some)
}

#[cfg(desktop)]
fn write_chosen(_app: &tauri::AppHandle, chosen: tauri_plugin_dialog::FilePath, bytes: &[u8]) -> Result<String> {
    let destination = crate::picked::path(chosen)?;
    std::fs::write(&destination, bytes).map_err(|e| AppError::Io(e.to_string()))?;
    Ok(destination.display().to_string())
}

#[cfg(mobile)]
fn write_chosen(app: &tauri::AppHandle, chosen: tauri_plugin_dialog::FilePath, bytes: &[u8]) -> Result<String> {
    crate::picked::write(app, chosen.clone(), bytes)?;
    Ok(crate::picked::label(&chosen))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_tag_typed_twice_is_stored_once_and_keeps_its_place() {
        let raw = ["Cozinha", " cozinha ", "", "Pão doce", "COZINHA"].map(String::from);
        assert_eq!(clean_tags(raw), ["cozinha", "pão doce"]);
    }
}
