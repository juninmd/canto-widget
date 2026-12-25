//! The desktop wallpaper, for the Glass skin: the webview blurs it behind the widget and takes the accent from it.
//! The OS backdrops (acrylic, Mica) turn solid while the window has no focus, which is how a widget spends its day.
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use std::time::UNIX_EPOCH;
use tauri::ipc::Response;
use tauri::AppHandle;

/// An 8K photo is about 30 MB; past this it is not a wallpaper worth reading.
const MAX_BYTES: u64 = 40 * 1024 * 1024;

/// Changes with the file and its content, and tells the webview nothing about the path (it holds the user name).
fn stamp(path: &Path) -> Option<String> {
    let meta = std::fs::metadata(path).ok().filter(|m| m.is_file() && m.len() > 0 && m.len() <= MAX_BYTES)?;
    let modified = meta.modified().ok()?.duration_since(UNIX_EPOCH).ok()?;
    let mut hash = Sha256::new();
    hash.update(path.to_string_lossy().as_bytes());
    hash.update(modified.as_nanos().to_le_bytes());
    hash.update(meta.len().to_le_bytes());
    Some(hash.finalize().iter().take(8).map(|b| format!("{b:02x}")).collect())
}

/// `gsettings` prints a quoted GVariant string: `'file:///usr/share/backgrounds/a%20b.jpg'`.
#[cfg(any(target_os = "linux", test))]
fn parse_gsettings(out: &str) -> Option<PathBuf> {
    let uri = out.trim().trim_matches('\'');
    url::Url::parse(uri).ok().filter(|u| u.scheme() == "file")?.to_file_path().ok()
}

/// macOS asks the person before an app reads these folders; a theme is not worth that prompt.
#[cfg(any(target_os = "macos", test))]
fn asks_permission(path: &Path, home: &Path) -> bool {
    ["Desktop", "Documents", "Downloads"].iter().any(|dir| path.starts_with(home.join(dir)))
}

#[cfg(windows)]
fn current(_app: &AppHandle) -> Option<PathBuf> {
    use windows::Win32::UI::WindowsAndMessaging::{
        SystemParametersInfoW, SPI_GETDESKWALLPAPER, SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS,
    };
    let mut buf = [0u16; 1024];
    // SAFETY: the buffer is writable for the length passed, in characters, as this action requires.
    unsafe {
        SystemParametersInfoW(
            SPI_GETDESKWALLPAPER,
            buf.len() as u32,
            Some(buf.as_mut_ptr().cast()),
            SYSTEM_PARAMETERS_INFO_UPDATE_FLAGS(0),
        )
        .ok()?;
    }
    let len = buf.iter().position(|c| *c == 0).unwrap_or(buf.len());
    // Empty means a plain color; Windows keeps the last picture's copy around, so it can't be trusted alone.
    let chosen = (len > 0).then(|| PathBuf::from(String::from_utf16_lossy(&buf[..len])))?;
    let copy = PathBuf::from(std::env::var_os("APPDATA")?).join(r"Microsoft\Windows\Themes\TranscodedWallpaper");
    Some(if copy.is_file() { copy } else { chosen })
}

#[cfg(target_os = "macos")]
fn current(app: &AppHandle) -> Option<PathBuf> {
    use objc2::MainThreadMarker;
    use objc2_app_kit::{NSScreen, NSWorkspace};
    let (tx, rx) = std::sync::mpsc::channel();
    app.run_on_main_thread(move || {
        let path = MainThreadMarker::new()
            .and_then(NSScreen::mainScreen)
            .and_then(|screen| NSWorkspace::sharedWorkspace().desktopImageURLForScreen(&screen))
            .and_then(|url| url.path())
            .map(|path| PathBuf::from(path.to_string()));
        let _ = tx.send(path);
    })
    .ok()?;
    let path = rx.recv_timeout(std::time::Duration::from_secs(2)).ok()??;
    let home = PathBuf::from(std::env::var_os("HOME")?);
    (!asks_permission(&path, &home)).then_some(path)
}

/// GNOME and the desktops that share its settings; the others answer nothing and Glass keeps its own color.
#[cfg(target_os = "linux")]
fn current(_app: &AppHandle) -> Option<PathBuf> {
    let ask = |key: &str| {
        let out = std::process::Command::new("gsettings").args(["get", "org.gnome.desktop.background", key]).output();
        parse_gsettings(&String::from_utf8_lossy(&out.ok().filter(|o| o.status.success())?.stdout))
    };
    let mut scheme = std::process::Command::new("gsettings");
    scheme.args(["get", "org.gnome.desktop.interface", "color-scheme"]);
    let dark = scheme.output().is_ok_and(|o| String::from_utf8_lossy(&o.stdout).contains("dark"));
    dark.then(|| ask("picture-uri-dark")).flatten().or_else(|| ask("picture-uri"))
}

#[cfg(mobile)]
fn current(_app: &AppHandle) -> Option<PathBuf> {
    None
}

/// Cheap to ask each time the widget shows; the picture is read again only when this moves.
#[tauri::command(async)]
pub fn wallpaper_stamp(app: AppHandle) -> Option<String> {
    stamp(&current(&app)?)
}

/// The file as it is, decoded in the webview's sandbox. Empty when there is no wallpaper to read.
#[tauri::command(async)]
pub fn wallpaper_read(app: AppHandle) -> Response {
    let bytes = current(&app).filter(|p| stamp(p).is_some()).and_then(|p| std::fs::read(p).ok());
    Response::new(bytes.unwrap_or_default())
}

#[cfg(test)]
#[path = "wallpaper_tests.rs"]
mod tests;
