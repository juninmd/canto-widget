use std::path::PathBuf;
use tauri::{Manager, State};
use tauri_plugin_clipboard_manager::ClipboardExt;

use serde::Serialize;

use crate::calendar::{self, AgendaItem};
use crate::clipboard::{ClipItem, ClipView, MAX_PINNED_CEILING};
use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::store;
use crate::transcripts::{self, TranscriptMeta, TranscriptSettings};
use crate::trash::Removed;
use crate::vault::AppState;

#[derive(Serialize)]
pub struct ClipList {
    pub items: Vec<ClipView>,
    pub max_pinned: usize,
    pub images: bool,
    /// Stamp taken before the read: a copy landing mid-read moves it again, so the next poll refetches.
    pub revision: String,
}

/// See `AppState::clip_revision`: one `stat`, no decryption; off the main thread because it still touches disk.
#[tauri::command(async)]
pub async fn clip_revision(app: tauri::AppHandle) -> String {
    crate::blocking::run(move || {
        let state = app.state::<AppState>();
        Ok(state.clip_revision())
    })
    .await
    .unwrap_or_else(|_| "locked".into())
}

#[tauri::command(async)]
pub fn clip_list(state: State<'_, AppState>, query: String) -> Result<ClipList> {
    let q = crate::text_fold::fold(query.trim());
    let revision = state.clip_revision();
    let hist = state.clip_load()?;
    let items = hist.items.iter().filter(|i| q.is_empty() || i.matches(&q)).map(ClipView::from).collect();
    Ok(ClipList { items, max_pinned: hist.max_pinned, images: hist.images, revision })
}

/// Each choice is optional, so changing one never writes a stale copy of the other. The cap is clamped so a typo
/// (`0`, a huge number) can't lock pinning out or defeat its purpose.
#[tauri::command(async)]
pub fn clip_prefs_set(state: State<'_, AppState>, max_pinned: Option<usize>, images: Option<bool>) -> Result<()> {
    state.clip_update(|hist| {
        hist.max_pinned = max_pinned.map_or(hist.max_pinned, |max| max.clamp(1, MAX_PINNED_CEILING));
        hist.images = images.unwrap_or(hist.images);
        Ok(((), true))
    })
}

#[tauri::command(async)]
pub fn clip_copy(app: tauri::AppHandle, state: State<'_, AppState>, id: String) -> Result<()> {
    let hist = state.clip_load()?;
    let item = hist.items.iter().find(|i| i.id == id).ok_or(AppError::NotFound)?;
    #[cfg(desktop)]
    if item.image.is_some() {
        return crate::clipboard::picture_os::copy_back(&app, &state, &item.id);
    }
    app.clipboard().write_text(item.text.clone()).map_err(|e| AppError::Io(e.to_string()))
}

/// Copies the item rewritten by `mode`; the stored history entry stays as it was.
#[tauri::command(async)]
pub fn clip_copy_as(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    id: String,
    mode: crate::clipboard::transform::Mode,
) -> Result<()> {
    let hist = state.clip_load()?;
    let item = hist.items.iter().find(|i| i.id == id).ok_or(AppError::NotFound)?;
    let text = crate::clipboard::transform::apply(&item.text, mode)?;
    app.clipboard().write_text(text).map_err(|e| AppError::Io(e.to_string()))
}

#[tauri::command(async)]
pub fn clip_pin(state: State<'_, AppState>, id: String) -> Result<()> {
    state.clip_update(|hist| Ok((hist.toggle_pin(&id)?, true)))
}

#[tauri::command(async)]
pub fn clip_delete(state: State<'_, AppState>, id: String) -> Result<Option<String>> {
    let removed = state.clip_update(|hist| {
        let (removed, kept) = std::mem::take(&mut hist.items).into_iter().partition(|i| i.id == id);
        hist.items = kept;
        Ok((removed, true))
    })?;
    Ok(store_clips(&state, removed))
}

#[tauri::command(async)]
pub fn clip_clear(state: State<'_, AppState>) -> Result<Option<String>> {
    let removed = state.clip_update(|hist| {
        let (pinned, removed) = std::mem::take(&mut hist.items).into_iter().partition(|i| i.pinned);
        hist.items = pinned;
        Ok((removed, true))
    })?;
    Ok(store_clips(&state, removed))
}

fn store_clips(state: &AppState, items: Vec<ClipItem>) -> Option<String> {
    if items.is_empty() {
        return None;
    }
    state.store_in_trash(Removed::Clips(items))
}

/// A phone reads the clipboard only when asked: iOS shows a paste banner on each read, and Android flags reads
/// done from the background. The UI asks when the person opens the clipboard tab.
#[tauri::command(async)]
pub fn clip_capture(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<()> {
    if !state.is_unlocked() {
        return Err(AppError::Locked);
    }
    if let Some(text) = app.clipboard().read_text().ok().filter(|_| !crate::clipboard::os::concealed()) {
        state.clip_update(|hist| Ok(((), hist.push(&text, new_id()))))?;
    }
    Ok(())
}

fn transcript_dir(state: &AppState) -> PathBuf {
    let cfg: Option<TranscriptSettings> = store::read_json(&store::settings_path(&state.dir)).unwrap_or_default();
    match cfg.map(|c| c.dir).filter(|d| !d.is_empty()) {
        Some(d) => PathBuf::from(d),
        None => transcripts::default_dir(),
    }
}

#[tauri::command(async)]
pub async fn transcripts_dir(app: tauri::AppHandle) -> String {
    crate::blocking::run(move || {
        let state = app.state::<AppState>();
        Ok(transcript_dir(&state).to_string_lossy().to_string())
    })
    .await
    .unwrap_or_default()
}

#[tauri::command(async)]
pub fn transcripts_set_dir(state: State<'_, AppState>, dir: String) -> Result<()> {
    let path = PathBuf::from(dir.trim());
    if !path.is_dir() {
        return Err(AppError::Config(crate::lang::tr("pasta inexistente", "folder does not exist").into()));
    }
    store::write_json_atomic(
        &store::settings_path(&state.dir),
        &TranscriptSettings { dir: path.to_string_lossy().to_string() },
    )
}

#[tauri::command(async)]
pub fn transcripts_list(state: State<'_, AppState>, query: String) -> Result<Vec<TranscriptMeta>> {
    transcripts::list(&transcript_dir(&state), &query)
}

#[tauri::command(async)]
pub fn transcript_read(state: State<'_, AppState>, name: String) -> Result<String> {
    transcripts::read(&transcript_dir(&state), &name)
}

/// Two of Google's largest pages: a busy week fits without paging forever.
const MAX_AGENDA_EVENTS: usize = 500;

#[tauri::command]
pub async fn agenda_today(app: tauri::AppHandle, time_min: String, time_max: String) -> Result<Vec<AgendaItem>> {
    crate::blocking::run(move || {
        calendar::follow::with_others(&app, &time_min, &time_max, |state| {
            calendar::events_all(&google_token(state)?, &time_min, &time_max, MAX_AGENDA_EVENTS)
        })
    })
    .await
}

/// The Google account alone; `calendar::follow::agenda` adds the other calendars.
pub(crate) fn agenda(state: &AppState, time_min: &str, time_max: &str, max_results: u32) -> Result<Vec<AgendaItem>> {
    calendar::events(&google_token(state)?, time_min, time_max, max_results)
}

/// Kept here for existing callers; the logic lives in `google_token`.
pub(crate) fn google_token(state: &AppState) -> Result<String> {
    crate::google::token::fresh(state)
}

#[tauri::command(async)]
pub fn open_link(url: String) -> Result<()> {
    // http(s) links only: the alert must never become a local scheme executor.
    let url = crate::web_url::parse_web_url(&url)?;
    tauri_plugin_opener::open_url(url.as_str(), None::<&str>).map_err(|e| AppError::Io(e.to_string()))
}
