//! Dragging a copied image off the pill into another program. The other program needs a real file, so this is the one
//! moment an image leaves the vault: a plain PNG in a private folder, gone in two minutes or at the lock.
use std::path::{Path, PathBuf};
use std::time::Duration;

use image::ImageFormat;
use tauri::{AppHandle, Manager, State};

use super::picture::unavailable;
use crate::error::{AppError, Result};
use crate::vault::AppState;

/// A chat reads the file only when it uploads, a moment after the drop.
const LIFE: Duration = Duration::from_secs(120);
/// The thumbnail that follows the cursor.
const ICON_SIDE: u32 = 160;

fn folder(root: &Path) -> PathBuf {
    root.join("clip-drag")
}

/// Every image taken out so far; at startup it also covers what a crash left behind.
pub fn wipe(root: &Path) {
    let _ = std::fs::remove_dir_all(folder(root));
}

/// The name the other program will show, so it says when and not which item.
fn file_name(now: chrono::DateTime<chrono::Local>) -> String {
    format!("canto-{}.png", now.format("%Y-%m-%d-%H%M%S"))
}

fn take_out(root: &Path, png: &[u8]) -> Result<PathBuf> {
    let dir = folder(root);
    crate::store::create_private_dir(&dir)?;
    let path = dir.join(file_name(chrono::Local::now()));
    std::fs::write(&path, png)?;
    Ok(path)
}

fn icon(png: &[u8]) -> Result<Vec<u8>> {
    let img = image::load_from_memory_with_format(png, ImageFormat::Png).map_err(|_| unavailable())?;
    let mut out = std::io::Cursor::new(Vec::new());
    img.thumbnail(ICON_SIDE, ICON_SIDE).write_to(&mut out, ImageFormat::Png).map_err(|_| unavailable())?;
    Ok(out.into_inner())
}

/// Counted from the moment the file exists, so no way the drag may end can leave it behind.
fn expire(path: PathBuf, life: Duration) {
    std::thread::spawn(move || {
        std::thread::sleep(life);
        let _ = std::fs::remove_file(path);
    });
}

fn ended(app: &AppHandle, path: PathBuf, dropped: bool) {
    if !dropped {
        let _ = std::fs::remove_file(path);
        return;
    }
    app.state::<super::fresh::FreshPicture>().clear();
    super::fresh::news(app);
}

/// The mouse button is still down on the thumbnail: the system takes the drag over from here.
#[tauri::command(async)]
pub fn clip_drag(app: AppHandle, window: tauri::WebviewWindow, state: State<'_, AppState>, id: String) -> Result<()> {
    let icon = drag::Image::Raw(icon(&state.picture_open(&id, super::picture::THUMB)?)?);
    let path = take_out(&state.dir, &state.picture_open(&id, "")?)?;
    expire(path.clone(), LIFE);
    app.clone()
        .run_on_main_thread(move || {
            let (done, file) = (app.clone(), path.clone());
            let on_end = move |result, _| ended(&done, file.clone(), matches!(result, drag::DragResult::Dropped));
            let item = drag::DragItem::Files(vec![path.clone()]);
            #[cfg(target_os = "linux")]
            let started = window
                .gtk_window()
                .is_ok_and(|w| drag::start_drag(&w, item, icon, on_end, drag::Options::default()).is_ok());
            #[cfg(not(target_os = "linux"))]
            let started = drag::start_drag(&window, item, icon, on_end, drag::Options::default()).is_ok();
            if !started {
                let _ = std::fs::remove_file(path);
            }
        })
        .map_err(|e| AppError::Io(e.to_string()))
}

#[cfg(test)]
#[path = "drag_out_tests.rs"]
mod tests;
