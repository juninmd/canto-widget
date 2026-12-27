//! What the clipboard watcher remembers between ticks, so it decrypts the history only for a really new copy.
#[cfg(desktop)]
use super::{picture::Copied, picture_os};
use sha2::{Digest, Sha256};
#[cfg(desktop)]
use tauri::Manager;
#[cfg(desktop)]
use tauri_plugin_clipboard_manager::ClipboardExt;

/// Without a change counter an image would be read whole on every tick; while it stays the same the reads space
/// out, up to one every 9 ticks (about 11 s).
const MAX_REST: u32 = 8;

#[derive(Default)]
pub struct ClipWatch {
    seq: Option<u32>,
    digest: [u8; 32],
    rest: u32,
    resting: u32,
}

/// An image comes with the digest of its pixels, so a repeat is told apart before it is compressed.
pub enum Found<I> {
    Text(String),
    Image(I),
}

impl ClipWatch {
    /// Content worth saving, if any; text wins when the same copy carries both. The OS change counter is recorded
    /// before reading, so what can't be read costs one try per copy instead of one per tick.
    pub fn next<I>(
        &mut self,
        seq: Option<u32>,
        concealed: impl Fn() -> bool,
        text: impl FnOnce() -> Option<String>,
        image: impl FnOnce() -> Option<(I, [u8; 32])>,
    ) -> Option<Found<I>> {
        if seq.is_some() && seq == self.seq {
            return None;
        }
        self.seq = seq;
        if concealed() {
            return None;
        }
        let (found, digest) = match text().filter(|t| !t.trim().is_empty()) {
            Some(text) => {
                (self.rest, self.resting) = (0, 0);
                let digest = Sha256::digest(text.as_bytes()).into();
                (Found::Text(text), digest)
            }
            None if self.resting > 0 => {
                self.resting -= 1;
                return None;
            }
            None => {
                let (image, digest) = image()?;
                (Found::Image(image), digest)
            }
        };
        if digest == self.digest || concealed() {
            if seq.is_none() && matches!(found, Found::Image(_)) {
                self.rest = (self.rest * 2 + 1).min(MAX_REST);
                self.resting = self.rest;
            }
            return None;
        }
        self.digest = digest;
        self.rest = 0;
        Some(found)
    }
}

/// Only decrypts the history when the content actually changed, else it would pay a read + AES-GCM of the whole file 50 times a minute.
#[cfg(desktop)]
pub fn watch(app: tauri::AppHandle) {
    crate::resilient::supervise("clipboard-watch", move || {
        let mut content = ClipWatch::default();
        let mut seen = crate::resilient::wake_revision();
        let mut swept = false;
        loop {
            let Some(state) = app.try_state::<crate::vault::AppState>() else {
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            };
            if !state.is_unlocked() {
                // Forget what was seen so the first copy after unlocking isn't mistaken for a repeat; sleep until unlock.
                content = ClipWatch::default();
                app.state::<super::fresh::FreshPicture>().clear();
                swept = false;
                seen = crate::resilient::wait_watchers(seen, None);
                continue;
            }
            if !std::mem::replace(&mut swept, true) {
                state.sweep_forgotten_pictures();
            }
            let found = content.next(
                super::os::sequence(),
                super::os::concealed,
                || app.clipboard().read_text().ok(),
                || {
                    picture_os::read(&app).map(|img| {
                        let digest = Copied::digest(&img);
                        (img, digest)
                    })
                },
            );
            let saved = match found {
                Some(Found::Text(text)) if !app.state::<crate::gmail::code_watch::GmailCodes>().is_code(&text) => {
                    state.clip_update(|hist| Ok(((), hist.push(&text, crate::commands::new_id()))))
                }
                Some(Found::Image(img)) => Copied::new(&img).map_or(Ok(()), |copied| {
                    if let Some(id) = state.clip_push_picture(&copied)? {
                        super::fresh::announce(&app, id, (copied.meta.width, copied.meta.height));
                    }
                    Ok(())
                }),
                _ => Ok(()),
            };
            if let Err(e) = saved {
                eprintln!("canto: a copy could not be saved to the history: {e}");
            }
            seen = crate::resilient::wait_watchers(seen, Some(std::time::Duration::from_millis(1200)));
        }
    });
}

#[cfg(test)]
#[path = "watch_tests.rs"]
mod tests;
