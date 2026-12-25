//! The history on disk: one sealed file, read and rewritten whole.
use super::{ClipHistory, CLIP_AAD};
use crate::error::Result;
use crate::model::now_ms;
use crate::resilient::LockExt;
use crate::store::{self, SealedBlob};
use crate::vault::AppState;

impl AppState {
    pub fn clip_load(&self) -> Result<ClipHistory> {
        let guard = self.session.lock_safe();
        let Some(session) = guard.as_ref() else {
            return Ok(ClipHistory::default());
        };
        match store::read_json::<SealedBlob>(&store::clip_path(&self.dir))? {
            None => Ok(ClipHistory::default()),
            Some(blob) => match blob.open(session.key(), CLIP_AAD) {
                Ok(plain) => Ok(serde_json::from_slice(&plain)?),
                // History is disposable: an unreadable envelope must not lock up the widget.
                Err(_) => Ok(ClipHistory::default()),
            },
        }
    }

    /// Cheap fingerprint of the history (lock state + file stamp and size): the tab's poll asks this
    /// every 2.5s and only pays the read + AES-GCM + JSON of `clip_load` when it changed. Any writer
    /// (watcher, restore, password change) replaces the file, so it moves the stamp too.
    pub fn clip_revision(&self) -> String {
        if !self.is_unlocked() {
            return "locked".into();
        }
        match std::fs::metadata(store::clip_path(&self.dir)) {
            Ok(meta) => {
                let stamp = meta
                    .modified()
                    .ok()
                    .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
                    .map_or(0, |d| d.as_nanos());
                format!("{stamp}:{}", meta.len())
            }
            Err(_) => "empty".into(),
        }
    }

    /// Load-modify-save under `clip_lock`; saves only when `f` reports a change.
    pub fn clip_update<T>(&self, f: impl FnOnce(&mut ClipHistory) -> Result<(T, bool)>) -> Result<T> {
        let _serial = self.clip_lock.lock_safe();
        let mut hist = self.clip_load()?;
        let mut keep = hist.picture_ids();
        let (out, changed) = f(&mut hist)?;
        if changed {
            self.clip_save(&hist)?;
            // What this change removed stays until the next one: the undo entry is only stored after this returns.
            keep.extend(hist.picture_ids());
            self.sweep_pictures(keep);
        }
        Ok(out)
    }

    pub fn clip_save(&self, hist: &ClipHistory) -> Result<()> {
        let guard = self.session.lock_safe();
        let Some(session) = guard.as_ref() else {
            return Ok(());
        };
        let plain = zeroize::Zeroizing::new(serde_json::to_vec(hist)?);
        let blob = SealedBlob::seal(session.key(), session.salt(), &plain, CLIP_AAD, now_ms())?;
        store::write_json_atomic(&store::clip_path(&self.dir), &blob)
    }
}

/// What an assistant reads of `clip_list`: no UI plumbing, and no images, which have no text to hand over.
pub fn for_assistant(mut list: serde_json::Value) -> serde_json::Value {
    if let Some(map) = list.as_object_mut() {
        for key in ["revision", "max_pinned", "images"] {
            map.remove(key);
        }
    }
    if let Some(items) = list.get_mut("items").and_then(serde_json::Value::as_array_mut) {
        items.retain(|i| i.get("image").is_none());
    }
    list
}

#[cfg(test)]
#[path = "saved_tests.rs"]
mod tests;
