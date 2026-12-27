#[cfg(desktop)]
pub mod drag_out;
#[cfg(desktop)]
pub mod fresh;
pub mod os;
pub mod paste_plain;
pub mod picture;
#[cfg(desktop)]
pub mod picture_os;
pub mod saved;
pub mod secret;
pub mod transform;
pub mod watch;

use serde::{Deserialize, Serialize};

use crate::error::Result;
use crate::model::now_ms;
use picture::ClipPicture;

pub const CLIP_AAD: &[u8] = b"canto.clip.v1";
const MAX_ITEMS: usize = 100;
pub const MAX_CHARS: usize = 32_000;
// Unpinned total kept on disk: every copy re-seals the whole history, so it must stay small.
const BUDGET_CHARS: usize = 1_000_000;
pub const PREVIEW_CHARS: usize = 500;
pub const DEFAULT_MAX_PINNED: usize = 100;
pub const MAX_PINNED_CEILING: usize = 1000;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipHistory {
    #[serde(default)]
    pub items: Vec<ClipItem>,
    /// Unlike `MAX_ITEMS`, pinned items had no cap at all before this: a runaway pin loop could
    /// grow the vault forever. `prune()` never evicts a pinned item; only `clip_pin` enforces it.
    #[serde(default = "default_max_pinned")]
    pub max_pinned: usize,
    /// Whether copied images are kept too; turning it off leaves the ones already saved.
    #[serde(default = "default_images")]
    pub images: bool,
}

fn default_images() -> bool {
    true
}

fn default_max_pinned() -> usize {
    DEFAULT_MAX_PINNED
}

impl Default for ClipHistory {
    fn default() -> Self {
        Self { items: Vec::new(), max_pinned: default_max_pinned(), images: default_images() }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ClipItem {
    pub id: String,
    pub text: String,
    pub copied_at: i64,
    #[serde(default)]
    pub pinned: bool,
    // Size of what was really copied; 0 in items saved before the cap existed.
    #[serde(default)]
    pub chars: usize,
    /// An image item has no text; the picture itself sits sealed in its own files.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub image: Option<ClipPicture>,
}

impl ClipItem {
    pub fn same_content(&self, other: &ClipItem) -> bool {
        match (&self.image, &other.image) {
            (Some(a), Some(b)) => a.digest == b.digest,
            (None, None) => self.text == other.text,
            _ => false,
        }
    }
}

#[derive(Debug, Serialize)]
pub struct ClipView {
    pub id: String,
    pub preview: String,
    pub chars: usize,
    pub kept: usize,
    pub truncated: bool,
    pub copied_at: i64,
    pub pinned: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub image: Option<picture::PictureView>,
}

impl From<&ClipItem> for ClipView {
    fn from(i: &ClipItem) -> Self {
        let stored = i.text.chars().count();
        ClipView {
            id: i.id.clone(),
            preview: i.text.chars().take(PREVIEW_CHARS).collect(),
            chars: i.chars.max(stored),
            kept: stored,
            truncated: i.chars > stored,
            copied_at: i.copied_at,
            pinned: i.pinned,
            image: i.image.as_ref().map(Into::into),
        }
    }
}

impl ClipHistory {
    pub fn pinned_count(&self) -> usize {
        self.items.iter().filter(|i| i.pinned).count()
    }

    /// Toggles pin, refusing to add a new one past `max_pinned`. Unpinning always succeeds.
    pub fn toggle_pin(&mut self, id: &str) -> Result<()> {
        let (pinned_now, max) = (self.pinned_count(), self.max_pinned);
        let pinned_images = self.items.iter().filter(|i| i.pinned && i.image.is_some()).count();
        let Some(item) = self.items.iter_mut().find(|i| i.id == id) else {
            return Ok(());
        };
        if !item.pinned && pinned_now >= max {
            return Err(crate::error::AppError::Config(format!(
                "{} {max} {}",
                crate::lang::tr("limite de", "limit of"),
                crate::lang::tr("itens fixados atingido", "pinned items reached")
            )));
        }
        if !item.pinned && item.image.is_some() && pinned_images >= picture::MAX_PINNED {
            return Err(crate::error::AppError::Config(format!(
                "{} {} {}",
                crate::lang::tr("limite de", "limit of"),
                picture::MAX_PINNED,
                crate::lang::tr("imagens fixadas atingido", "pinned images reached")
            )));
        }
        item.pinned = !item.pinned;
        Ok(())
    }

    pub fn push(&mut self, text: &str, id: String) -> bool {
        let text = text.trim();
        if text.is_empty() || crate::clipboard::secret::looks_like_secret(text) {
            return false;
        }
        let chars = text.chars().count();
        let text: String = text.chars().take(MAX_CHARS).collect();
        if self.items.first().is_some_and(|i| i.text == text && i.chars.max(chars) == chars) {
            return false;
        }
        let pinned = self.items.iter().any(|i| i.text == text && i.pinned);
        self.items.retain(|i| i.text != text);
        self.items.insert(0, ClipItem { id, text, copied_at: now_ms(), pinned, chars, image: None });
        self.prune();
        true
    }

    pub(crate) fn prune(&mut self) {
        let (mut kept, mut used) = (0, 0);
        let mut pictures = picture::Quota::default();
        let mut first = true;
        self.items.retain(|i| {
            if i.pinned {
                return true;
            }
            kept += 1;
            used += i.text.chars().count();
            let fits = i.image.as_ref().is_none_or(|p| pictures.fits(p));
            let keep = first || (fits && kept <= MAX_ITEMS && used <= BUDGET_CHARS);
            first = false;
            keep
        });
    }
}

#[cfg(test)]
#[path = "tests.rs"]
mod tests;
