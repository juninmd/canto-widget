//! Audio files the person picked to ring the alerts. Each one is copied to the app folder, so moving or deleting the
//! original never silences an alert, and left unsealed, since alerts ring with the vault locked.
use std::path::{Path, PathBuf};
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::ipc::Response;
use tauri::{AppHandle, Manager};
use tauri_plugin_dialog::DialogExt;

use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::resilient::LockExt;
use crate::vault::AppState;
use crate::{picked, store};

const MAX_BYTES: u64 = 2 * 1024 * 1024;
const MAX_SOUNDS: usize = 12;
const MAX_NAME: usize = 60;
const EXTENSIONS: [&str; 6] = ["mp3", "wav", "ogg", "m4a", "aac", "flac"];

/// The list is read, changed and written back; two windows at once would drop an entry.
static LIST: Mutex<()> = Mutex::new(());

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub struct OwnSound {
    pub id: String,
    pub name: String,
}

fn folder(dir: &Path) -> PathBuf {
    dir.join("sons")
}

fn index(dir: &Path) -> PathBuf {
    folder(dir).join("sons.json")
}

fn refuse(pt: &'static str, en: &'static str) -> AppError {
    AppError::Config(tr(pt, en).into())
}

/// A damaged list reads as empty: the alerts go back to a built-in sound instead of failing.
pub fn list(dir: &Path) -> Vec<OwnSound> {
    store::read_json(&index(dir)).ok().flatten().unwrap_or_default()
}

/// By content, not by extension: what isn't audio never gets copied nor handed to the webview.
fn is_audio(bytes: &[u8]) -> bool {
    let mpeg = bytes.len() > 1 && bytes[0] == 0xFF && bytes[1] & 0xE0 == 0xE0;
    mpeg || [&b"ID3"[..], b"OggS", b"fLaC"].iter().any(|magic| bytes.starts_with(magic))
        || (bytes.starts_with(b"RIFF") && bytes.get(8..12) == Some(b"WAVE"))
        || bytes.get(4..8) == Some(b"ftyp")
}

fn label(source: &Path) -> String {
    let stem = source.file_stem().unwrap_or_default().to_string_lossy();
    let clean: String = stem.chars().filter(|c| !c.is_control()).take(MAX_NAME).collect();
    match clean.trim() {
        "" => tr("som", "sound").into(),
        name => name.into(),
    }
}

pub fn add(dir: &Path, source: &Path) -> Result<OwnSound> {
    let bytes = store::read_capped(source, MAX_BYTES, tr("o som passa de 2 MB", "the sound is over 2 MB"))?;
    if !is_audio(&bytes) {
        return Err(refuse("este arquivo não é um áudio que o Canto toca", "this file is not audio Canto can play"));
    }
    let _guard = LIST.lock_safe();
    let mut sounds = list(dir);
    if sounds.len() >= MAX_SOUNDS {
        return Err(refuse("remova um som antes: o limite é 12", "remove a sound first: the limit is 12"));
    }
    let sound = OwnSound { id: crate::commands::new_id(), name: label(source) };
    let copy = folder(dir).join(&sound.id);
    store::write_bytes_atomic(&copy, &bytes)?;
    sounds.push(sound.clone());
    if let Err(e) = store::write_json_atomic(&index(dir), &sounds) {
        let _ = std::fs::remove_file(copy);
        return Err(e);
    }
    Ok(sound)
}

/// Only an id from the list becomes a path, so the webview can't name a file of its own.
pub fn read(dir: &Path, id: &str) -> Result<Vec<u8>> {
    if !list(dir).iter().any(|s| s.id == id) {
        return Err(refuse("som não encontrado", "sound not found"));
    }
    store::read_capped(&folder(dir).join(id), MAX_BYTES, tr("o som passa de 2 MB", "the sound is over 2 MB"))
}

pub fn remove(dir: &Path, id: &str) -> Result<Vec<OwnSound>> {
    let _guard = LIST.lock_safe();
    let mut sounds = list(dir);
    let before = sounds.len();
    sounds.retain(|s| s.id != id);
    if sounds.len() < before {
        store::write_json_atomic(&index(dir), &sounds)?;
        let _ = std::fs::remove_file(folder(dir).join(id));
    }
    Ok(sounds)
}

fn home(app: &AppHandle) -> PathBuf {
    app.state::<AppState>().dir.clone()
}

#[tauri::command(async)]
pub fn alert_sound_list(app: AppHandle) -> Vec<OwnSound> {
    list(&home(&app))
}

/// The path comes from the system's dialog, never from the webview.
#[tauri::command(async)]
pub fn alert_sound_add(app: AppHandle) -> Result<Option<OwnSound>> {
    let Some(chosen) = app.dialog().file().add_filter(tr("Áudio", "Audio"), &EXTENSIONS).blocking_pick_file() else {
        return Ok(None);
    };
    add(&home(&app), &picked::path(chosen)?).map(Some)
}

#[tauri::command(async)]
pub fn alert_sound_read(app: AppHandle, id: String) -> Result<Response> {
    read(&home(&app), &id).map(Response::new)
}

#[tauri::command(async)]
pub fn alert_sound_remove(app: AppHandle, id: String) -> Result<Vec<OwnSound>> {
    remove(&home(&app), &id)
}

#[cfg(test)]
#[path = "sound_tests.rs"]
mod tests;
