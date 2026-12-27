//! The screenshot just copied, offered on the pill for a few seconds. Only its id and size: the picture stays sealed.
use std::sync::Mutex;

use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

use crate::model::now_ms;
use crate::resilient::LockExt;

/// Long enough to notice it and reach the pill; after that it is one more item of the history.
const LIFE_MS: i64 = 15_000;

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Fresh {
    pub id: String,
    pub width: u32,
    pub height: u32,
    #[serde(skip)]
    at: i64,
}

#[derive(Default)]
pub struct FreshPicture(Mutex<Option<Fresh>>);

impl FreshPicture {
    fn arrived(&self, id: String, (width, height): (u32, u32), at: i64) {
        *self.0.lock_safe() = Some(Fresh { id, width, height, at });
    }

    pub fn current(&self, now: i64) -> Option<Fresh> {
        self.0.lock_safe().clone().filter(|f| now - f.at < LIFE_MS)
    }

    pub fn clear(&self) {
        *self.0.lock_safe() = None;
    }
}

/// The pill reads on its own pace, up to 30 s apart: it is told when the picture comes and when its time is up.
pub fn announce(app: &AppHandle, id: String, size: (u32, u32)) {
    app.state::<FreshPicture>().arrived(id, size, now_ms());
    news(app);
    let app = app.clone();
    std::thread::spawn(move || {
        std::thread::sleep(std::time::Duration::from_millis(LIFE_MS as u64));
        news(&app);
    });
}

pub fn news(app: &AppHandle) {
    let _ = app.emit_to(crate::strip::WINDOW, crate::strip::NEWS_EVENT, ());
}

/// The quick clips window, where the picture is seen whole; taken from there, it leaves the pill.
#[tauri::command(async)]
pub fn clip_fresh_open(app: AppHandle) -> crate::error::Result<()> {
    app.state::<FreshPicture>().clear();
    crate::capture::open_clips(&app).map_err(|e| crate::error::AppError::Io(e.to_string()))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_screenshot_stays_a_few_seconds_and_a_newer_one_takes_its_place() {
        let fresh = FreshPicture::default();
        assert!(fresh.current(0).is_none());
        fresh.arrived("a".into(), (10, 5), 1_000);
        assert_eq!(fresh.current(1_000 + LIFE_MS - 1).unwrap().id, "a");
        fresh.arrived("b".into(), (20, 8), 9_000);
        assert_eq!(fresh.current(1_000 + LIFE_MS).unwrap().id, "b");
        assert!(fresh.current(9_000 + LIFE_MS).is_none());
    }

    #[test]
    fn once_cleared_it_does_not_come_back() {
        let fresh = FreshPicture::default();
        fresh.arrived("a".into(), (10, 5), 1_000);
        fresh.clear();
        assert!(fresh.current(1_001).is_none());
    }
}
