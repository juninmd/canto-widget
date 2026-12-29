use tauri::{AppHandle, WebviewWindow, WebviewWindowBuilder};

/// Webviews invoke commands immediately, so their managed state and tray must already exist.
pub fn create_windows(app: &AppHandle) -> tauri::Result<()> {
    let mut windows = app.config().app.windows.iter().filter(|w| at_boot(&w.label));
    windows.try_for_each(|w| create(app, &w.label).map(drop))
}

/// The mini-dashboard is off for most people, and its page alone takes some 60 MB: its watcher makes it when it is on.
/// The others must answer a shortcut or an alert at once.
fn at_boot(label: &str) -> bool {
    label != crate::strip::WINDOW
}

/// Makes a window declared in `tauri.conf.json`. Not from the main thread once the app runs: WebView2 would wait for
/// itself.
pub fn create(app: &AppHandle, label: &str) -> tauri::Result<WebviewWindow> {
    let config = app.config().app.windows.iter().find(|w| w.label == label).ok_or(tauri::Error::WindowNotFound)?;
    WebviewWindowBuilder::from_config(app, config)?.build()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_mini_dashboard_waits_to_be_wanted() {
        let conf: serde_json::Value = serde_json::from_str(include_str!("../tauri.conf.json")).unwrap();
        let labels = conf["app"]["windows"].as_array().unwrap().iter().map(|w| w["label"].as_str().unwrap());
        let late: Vec<&str> = labels.filter(|l| !at_boot(l)).collect();
        assert_eq!(late, ["strip"]);
    }
}
