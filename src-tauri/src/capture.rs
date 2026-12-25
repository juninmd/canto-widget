//! Pop-ups opened by a global shortcut without showing the widget: quick capture (jot a task or a note) and the quick
//! clips (pick something copied before). Declared in `tauri.conf.json` and hidden until used, like the alert pop-up.
use tauri::{Emitter, Manager};

pub const CAPTURE_WINDOW: &str = "capture";
pub const CAPTURE_EVENT: &str = "canto://capture";
pub const CLIPS_WINDOW: &str = "clips";
pub const CLIPS_EVENT: &str = "canto://clips";

/// Transient windows: they hide on blur and only close themselves.
pub fn is_popup(label: &str) -> bool {
    label == CAPTURE_WINDOW || label == CLIPS_WINDOW
}

/// A locked vault can't save (nor open the history), so the shortcut brings the widget up on its lock screen instead.
pub fn should_capture(unlocked: bool) -> bool {
    unlocked
}

pub fn open(app: &tauri::AppHandle) -> tauri::Result<()> {
    open_popup(app, CAPTURE_WINDOW, CAPTURE_EVENT)
}

pub fn open_clips(app: &tauri::AppHandle) -> tauri::Result<()> {
    open_popup(app, CLIPS_WINDOW, CLIPS_EVENT)
}

fn open_popup(app: &tauri::AppHandle, label: &str, event: &str) -> tauri::Result<()> {
    let unlocked = app.try_state::<crate::vault::AppState>().is_some_and(|s| s.is_unlocked());
    if !should_capture(unlocked) {
        return crate::window::show(app);
    }
    let Some(win) = app.get_webview_window(label) else {
        return Ok(());
    };
    win.center()?;
    win.show()?;
    win.set_focus()?;
    app.emit_to(label, event, ())
}

/// Hides the pop-up that asked; any other window calling this keeps its place.
#[tauri::command]
pub fn capture_close(window: tauri::WebviewWindow) {
    if is_popup(window.label()) {
        let _ = window.hide();
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn capture_needs_an_unlocked_vault() {
        assert!(should_capture(true));
        assert!(!should_capture(false));
    }

    #[test]
    fn the_popups_hide_when_they_lose_focus() {
        let lib = include_str!("tray.rs");
        let at = lib.find("WindowEvent::Focused(false) if capture::is_popup(win.label())").expect("blur arm");
        assert!(lib[at..at + 200].contains("win.hide()"), "a forgotten pop-up must not stay on top");
        assert!(is_popup("capture") && is_popup("clips"));
        assert!(!is_popup("main") && !is_popup("strip"), "the widget and the pill stay when another app takes focus");
    }

    #[test]
    fn the_popup_windows_are_declared_hidden_and_allowed() {
        let conf: serde_json::Value = serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let windows = conf["app"]["windows"].as_array().unwrap();
        let caps = include_str!("../capabilities/default.json");
        for label in [CAPTURE_WINDOW, CLIPS_WINDOW] {
            let popup = windows.iter().find(|w| w["label"] == label).expect("pop-up window in tauri.conf.json");
            assert_eq!(popup["visible"], false, "hidden until the shortcut opens it");
            assert_eq!(popup["url"], format!("index.html?{label}"));
            assert!(caps.contains(&format!("\"{label}\"")), "{label} needs the IPC permissions");
        }
    }
}
