//! Copied images: the full PNG and its thumbnail, each sealed in a file of its own, so a text copy never re-seals them.
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use tauri::State;

use super::{ClipHistory, ClipItem};
use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::note_images::valid_id;
use crate::resilient::LockExt;
use crate::store::{self, SealedBlob};
use crate::vault::AppState;

/// Frozen like every other AAD: changing it makes every stored image unreadable.
pub const CLIP_IMAGE_AAD: &[u8] = b"canto.clip-image.v1";
/// Images weigh far more than text, so they have limits of their own; pinned ones are only bound by `MAX_PINNED`.
const MAX_KEPT: usize = 20;
pub const MAX_PINNED: usize = 20;
const MAX_TOTAL_BYTES: usize = 100 * 1024 * 1024;
pub const MAX_BYTES: usize = 20 * 1024 * 1024;
pub(super) const THUMB: &str = ".thumb";

/// What the history keeps about an image; the picture itself is in the item's two files.
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipPicture {
    pub width: u32,
    pub height: u32,
    pub bytes: usize,
    /// Of the pixels, so the same image copied twice is one item.
    pub digest: String,
}

#[derive(Debug, Serialize)]
pub struct PictureView {
    width: u32,
    height: u32,
    bytes: usize,
}

impl From<&ClipPicture> for PictureView {
    fn from(p: &ClipPicture) -> Self {
        PictureView { width: p.width, height: p.height, bytes: p.bytes }
    }
}

/// An image off the clipboard, already compressed.
pub struct Copied {
    pub meta: ClipPicture,
    pub png: Vec<u8>,
    pub thumb: Vec<u8>,
}

/// How much of the unpinned allowance is taken, newest item first.
#[derive(Default)]
pub struct Quota {
    count: usize,
    bytes: usize,
}

impl Quota {
    pub fn fits(&mut self, p: &ClipPicture) -> bool {
        self.count += 1;
        self.bytes += p.bytes;
        self.count <= MAX_KEPT && self.bytes <= MAX_TOTAL_BYTES
    }
}

impl ClipItem {
    /// `needle` comes folded. An image has no text, so it answers to its own name.
    pub fn matches(&self, needle: &str) -> bool {
        let text = if self.image.is_some() { crate::lang::tr("imagem", "image") } else { &self.text };
        crate::text_fold::contains(text, needle)
    }
}

impl ClipHistory {
    pub fn picture_ids(&self) -> HashSet<String> {
        self.items.iter().filter(|i| i.image.is_some()).map(|i| i.id.clone()).collect()
    }

    /// An image already in the history goes back to the top with its files and its pin. `None` when it isn't there.
    fn raise(&mut self, digest: &str) -> Option<bool> {
        let at = self.items.iter().position(|i| i.image.as_ref().is_some_and(|p| p.digest == digest))?;
        if at > 0 {
            let mut item = self.items.remove(at);
            item.copied_at = now_ms();
            self.items.insert(0, item);
        }
        Some(at > 0)
    }
}

/// Frozen folder name, next to `vault.json`.
pub fn dir(dir: &Path) -> PathBuf {
    dir.join("clip-images")
}

fn path(root: &Path, id: &str, suffix: &str) -> Result<PathBuf> {
    if !valid_id(id) {
        return Err(unavailable());
    }
    Ok(dir(root).join(format!("{id}{suffix}.json")))
}

fn file_id(path: &Path) -> Option<&str> {
    let stem = path.file_stem()?.to_str()?;
    Some(stem.strip_suffix(THUMB).unwrap_or(stem)).filter(|id| valid_id(id))
}

/// Sealed files on disk; staged (`.next`) and temp copies are left out.
pub fn files(root: &Path) -> Vec<PathBuf> {
    let Ok(entries) = std::fs::read_dir(dir(root)) else {
        return Vec::new();
    };
    entries
        .filter_map(|e| e.ok().map(|e| e.path()))
        .filter(|p| p.extension().is_some_and(|x| x == "json") && file_id(p).is_some())
        .collect()
}

pub(super) fn unavailable() -> AppError {
    AppError::Config(crate::lang::tr("imagem indisponível", "image unavailable").into())
}

impl AppState {
    /// The id of an image that was not in the history yet; `None` when nothing new came in.
    pub fn clip_push_picture(&self, copied: &Copied) -> Result<Option<String>> {
        self.clip_update(|hist| {
            if !hist.images {
                return Ok((None, false));
            }
            if let Some(moved) = hist.raise(&copied.meta.digest) {
                return Ok((None, moved));
            }
            let id = new_id();
            self.picture_seal(&path(&self.dir, &id, "")?, &copied.png)?;
            self.picture_seal(&path(&self.dir, &id, THUMB)?, &copied.thumb)?;
            let image = Some(copied.meta.clone());
            hist.items.insert(
                0,
                ClipItem { id: id.clone(), text: String::new(), copied_at: now_ms(), pinned: false, chars: 0, image },
            );
            hist.prune();
            Ok((Some(id), true))
        })
    }

    fn picture_seal(&self, path: &Path, png: &[u8]) -> Result<()> {
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        let blob = SealedBlob::seal(session.key(), session.salt(), png, CLIP_IMAGE_AAD, now_ms())?;
        store::write_json_atomic(path, &blob)
    }

    pub(super) fn picture_open(&self, id: &str, suffix: &str) -> Result<zeroize::Zeroizing<Vec<u8>>> {
        let path = path(&self.dir, id, suffix)?;
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        let blob: SealedBlob = store::read_json(&path)?.ok_or_else(unavailable)?;
        blob.open(session.key(), CLIP_IMAGE_AAD).map_err(|_| unavailable())
    }

    /// Deletes the files of every image outside `keep` and the undo list. Locked, the history just read may be the
    /// empty stand-in, so nothing is touched. Best-effort: what stays is retried on the next copy or unlock.
    pub(super) fn sweep_pictures(&self, mut keep: HashSet<String>) {
        if !self.is_unlocked() {
            return;
        }
        keep.extend(self.trash.picture_ids());
        for path in files(&self.dir) {
            if file_id(&path).is_some_and(|id| !keep.contains(id)) {
                let _ = std::fs::remove_file(path);
            }
        }
    }

    /// Images removed before the last lock can't be undone anymore, so their files go on the next unlock.
    pub fn sweep_forgotten_pictures(&self) {
        let _serial = self.clip_lock.lock_safe();
        if let Ok(hist) = self.clip_load() {
            self.sweep_pictures(hist.picture_ids());
        }
    }
}

/// The small version only: the full image never crosses to the webview.
#[tauri::command(async)]
pub fn clip_thumb(state: State<'_, AppState>, id: String) -> Result<String> {
    Ok(format!("data:image/png;base64,{}", B64.encode(&*state.picture_open(&id, THUMB)?)))
}

#[cfg(all(test, desktop))]
#[path = "picture_tests.rs"]
mod tests;
