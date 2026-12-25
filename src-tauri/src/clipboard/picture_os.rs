//! Reading and writing images on the system clipboard, desktop only: the clipboard plugin has none on a phone.
use super::picture::{unavailable, ClipPicture, Copied, MAX_BYTES};
use crate::error::{AppError, Result};
use crate::vault::AppState;
use image::codecs::png::{CompressionType, FilterType, PngEncoder};
use image::{ImageFormat, RgbaImage};
use sha2::{Digest, Sha256};
use tauri_plugin_clipboard_manager::ClipboardExt;

/// Two 4K screens side by side are about 17 million.
const MAX_PIXELS: u64 = 50_000_000;
const THUMB_BOX: (u32, u32) = (480, 360);

pub fn read(app: &tauri::AppHandle) -> Option<RgbaImage> {
    let img = app.clipboard().read_image().ok()?;
    RgbaImage::from_raw(img.width(), img.height(), img.rgba().to_vec())
}

impl Copied {
    pub fn digest(img: &RgbaImage) -> [u8; 32] {
        let mut hash = Sha256::new();
        hash.update(img.width().to_le_bytes());
        hash.update(img.as_raw());
        hash.finalize().into()
    }

    /// `None` for an image too large to keep.
    pub fn new(img: &RgbaImage) -> Option<Copied> {
        let (width, height) = img.dimensions();
        if width == 0 || height == 0 || u64::from(width) * u64::from(height) > MAX_PIXELS {
            return None;
        }
        let png = encode(img)?;
        if png.len() > MAX_BYTES {
            return None;
        }
        let digest = Copied::digest(img).iter().take(16).map(|b| format!("{b:02x}")).collect();
        let meta = ClipPicture { width, height, bytes: png.len(), digest };
        Some(Copied { meta, png, thumb: encode(&shrink(img))? })
    }
}

fn encode(img: &RgbaImage) -> Option<Vec<u8>> {
    let mut out = Vec::new();
    img.write_with_encoder(PngEncoder::new_with_quality(&mut out, CompressionType::Fast, FilterType::Adaptive)).ok()?;
    Some(out)
}

fn shrink(img: &RgbaImage) -> RgbaImage {
    let (w, h) = img.dimensions();
    let scale = (f64::from(THUMB_BOX.0) / f64::from(w)).min(f64::from(THUMB_BOX.1) / f64::from(h));
    if scale >= 1.0 {
        return img.clone();
    }
    let side = |n: u32| ((f64::from(n) * scale).round() as u32).max(1);
    image::imageops::thumbnail(img, side(w), side(h))
}

pub fn copy_back(app: &tauri::AppHandle, state: &AppState, id: &str) -> Result<()> {
    let png = state.picture_open(id, "")?;
    let img = image::load_from_memory_with_format(&png, ImageFormat::Png).map_err(|_| unavailable())?.into_rgba8();
    let (width, height) = img.dimensions();
    let img = tauri::image::Image::new_owned(img.into_raw(), width, height);
    app.clipboard().write_image(&img).map_err(|e| AppError::Io(e.to_string()))
}
