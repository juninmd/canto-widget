use crate::resilient::LockExt;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::{LogicalPosition, LogicalSize, Manager, State, WebviewWindow};

use crate::error::{AppError, Result};
use crate::store;

pub const DEFAULT_WIDTH: f64 = 420.0;
pub const DEFAULT_HEIGHT: f64 = 580.0;
/// Tolerance to recognize the position the app itself anchored, not a drag.
const SLACK_PX: f64 = 4.0;

/// Edge the sidebar docks to.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Default, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Side {
    Left,
    #[default]
    Right,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct WindowConfig {
    /// Top-left corner in logical pixels; `None` = anchored to the monitor's corner.
    #[serde(default, alias = "posicao")]
    pub position: Option<(f64, f64)>,
    /// Physical top-left corner used on Windows/X11 so mixed-DPI monitors place without scaling against the wrong display.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub physical_position: Option<(i32, i32)>,
    #[serde(default, alias = "tamanho")]
    pub size: Option<(f64, f64)>,
    #[serde(default = "yes", alias = "sempre_no_topo")]
    pub always_on_top: bool,
    /// Mini mode survives a restart; the saved position and size stay those of the normal window.
    #[serde(default)]
    pub mini: bool,
    /// Sidebar mode: docked to the right edge of the work area, hidden while the mouse is away (`sidebar.rs`).
    #[serde(default)]
    pub sidebar: bool,
    /// Which edge the sidebar docks to; old files keep the right edge.
    #[serde(default)]
    pub sidebar_side: Side,
    /// Monitor label (see `strip::place::monitor_label`) the sidebar lives on; `None` or unplugged = the widget's own.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub sidebar_monitor: Option<String>,
    /// Corner side the alert pop-up rings on; old files keep the right.
    #[serde(default)]
    pub alert_side: Side,
    /// Monitor label the pop-up rings on; `None` or unplugged = the one under the pointer.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub alert_monitor: Option<String>,
}

fn yes() -> bool {
    true
}

impl Default for WindowConfig {
    fn default() -> Self {
        Self {
            position: None,
            physical_position: None,
            size: None,
            always_on_top: true,
            mini: false,
            sidebar: false,
            sidebar_side: Side::Right,
            sidebar_monitor: None,
            alert_side: Side::Right,
            alert_monitor: None,
        }
    }
}

pub type Area = (f64, f64, f64, f64);

/// A disconnected monitor or smaller resolution must not leave the widget stranded off-screen.
pub fn fits(pos: (f64, f64), size: (f64, f64), areas: &[Area]) -> bool {
    areas.iter().any(|&(x, y, w, h)| {
        pos.0 >= x - SLACK_PX
            && pos.1 >= y - SLACK_PX
            && pos.0 + size.0 <= x + w + SLACK_PX
            && pos.1 + size.1 <= y + h + SLACK_PX
    })
}

/// Checks a physical corner against each monitor's physical work area using that monitor's own scale factor.
#[cfg(any(not(target_os = "macos"), test))]
pub fn fits_physical(pos: (f64, f64), logical_size: (f64, f64), areas: &[(Area, f64)]) -> bool {
    areas.iter().any(|&((x, y, w, h), scale)| {
        let slack = SLACK_PX * scale;
        let sw = logical_size.0 * scale;
        let sh = logical_size.1 * scale;
        pos.0 >= x - slack && pos.1 >= y - slack && pos.0 + sw <= x + w + slack && pos.1 + sh <= y + h + slack
    })
}

pub fn close_to(a: (f64, f64), b: (f64, f64)) -> bool {
    (a.0 - b.0).abs() <= SLACK_PX && (a.1 - b.1).abs() <= SLACK_PX
}

#[derive(Default)]
pub struct WindowState {
    cfg: Mutex<WindowConfig>,
    dirty: AtomicBool,
    /// Maximized (fullscreen) by `mode::set_max`. Not persisted, and kept here because the macOS "simple" fullscreen
    /// is invisible to `is_fullscreen()`.
    max: AtomicBool,
    /// The sidebar is tucked against the edge, with only a thin strip showing. Never persisted.
    peeking: AtomicBool,
    /// Work area + scale factor of the monitor the sidebar lives on: a tucked window reports the next monitor.
    dock_area: Mutex<Option<(Area, f64)>>,
}

fn path(dir: &Path) -> PathBuf {
    dir.join("janela.json")
}

impl WindowState {
    pub fn load(dir: &Path) -> Self {
        // A corrupted file doesn't stop the widget from opening: it falls back to the corner.
        let cfg = store::read_json(&path(dir)).ok().flatten().unwrap_or_default();
        Self { cfg: Mutex::new(cfg), ..Self::default() }
    }

    pub fn cfg(&self) -> WindowConfig {
        self.cfg.lock_safe().clone()
    }

    pub fn is_max(&self) -> bool {
        self.max.load(Ordering::Relaxed)
    }

    pub fn set_max(&self, on: bool) {
        self.max.store(on, Ordering::Relaxed);
    }

    pub fn is_peeking(&self) -> bool {
        self.peeking.load(Ordering::Relaxed)
    }

    pub fn set_peeking(&self, on: bool) {
        self.peeking.store(on, Ordering::Relaxed);
    }

    pub fn dock_area(&self) -> Option<(Area, f64)> {
        *self.dock_area.lock_safe()
    }

    pub fn set_dock_area(&self, area: Option<(Area, f64)>) {
        *self.dock_area.lock_safe() = area;
    }

    pub fn is_dirty(&self) -> bool {
        self.dirty.load(Ordering::Relaxed)
    }

    pub fn change(&self, f: impl FnOnce(&mut WindowConfig)) {
        let mut cfg = self.cfg.lock_safe();
        let before = cfg.clone();
        f(&mut cfg);
        if *cfg != before {
            let was_dirty = self.dirty.swap(true, Ordering::Relaxed);
            if !was_dirty {
                crate::resilient::wake_watchers();
            }
        }
    }

    /// Persists only if changed; dragging fires dozens of events per second.
    pub fn save_if_dirty(&self, dir: &Path) -> Result<()> {
        if self.dirty.swap(false, Ordering::Relaxed) {
            store::write_json_atomic(&path(dir), &self.cfg())?;
        }
        Ok(())
    }
}

fn areas(win: &WebviewWindow) -> Vec<Area> {
    win.available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|m| {
            let s = m.scale_factor();
            let (p, t) = (m.work_area().position.to_logical::<f64>(s), m.work_area().size.to_logical::<f64>(s));
            (p.x, p.y, t.width, t.height)
        })
        .collect()
}

#[cfg(not(target_os = "macos"))]
fn physical_areas(win: &WebviewWindow) -> Vec<(Area, f64)> {
    win.available_monitors()
        .unwrap_or_default()
        .iter()
        .map(|m| {
            let work = m.work_area();
            let (p, t) = (work.position, work.size);
            ((f64::from(p.x), f64::from(p.y), f64::from(t.width), f64::from(t.height)), m.scale_factor())
        })
        .collect()
}

/// A saved size the window cannot possibly have — the iconic 160x28 rect a minimize used to record, a corrupted
/// file — would reopen the widget as a sliver, so it falls back to the default.
pub fn usable_size(size: Option<(f64, f64)>) -> (f64, f64) {
    let (min_w, min_h) = crate::window::mode::NORMAL_MIN;
    size.filter(|&(w, h)| w >= min_w && h >= min_h).unwrap_or((DEFAULT_WIDTH, DEFAULT_HEIGHT))
}

pub fn place(win: &WebviewWindow) -> tauri::Result<()> {
    // In fullscreen the OS owns the rectangle; touching it would kick the window out of that mode.
    if crate::window::mode::is_max(win) {
        return Ok(());
    }
    let Some(window_state) = win.try_state::<WindowState>() else {
        return crate::window::anchor_bottom_right(win);
    };
    let cfg = window_state.cfg();
    if cfg.mini {
        return crate::window::mode::place_mini(win, crate::window::mode::MINI_DEFAULT);
    }
    if cfg.sidebar {
        return crate::window::sidebar::place(win, &window_state, &cfg);
    }
    crate::window::mode::strip_chrome(win)?;
    crate::window::mode::restore_limits(win)?;
    let size = usable_size(cfg.size);
    #[cfg(not(target_os = "macos"))]
    if let Some((px, py)) = cfg.physical_position.filter(|&(px, py)| {
        let areas = physical_areas(win);
        fits_physical((f64::from(px), f64::from(py)), size, &areas)
    }) {
        // Move before sizing so the target monitor's scale factor applies to LogicalSize.
        win.set_position(tauri::PhysicalPosition::new(px, py))?;
        return win.set_size(LogicalSize::new(size.0, size.1));
    }
    win.set_size(LogicalSize::new(size.0, size.1))?;
    match cfg.position.filter(|&p| fits(p, size, &areas(win))) {
        Some((x, y)) => win.set_position(LogicalPosition::new(x, y)),
        None => crate::window::anchor_bottom_right(win),
    }
}

pub fn record(win: &tauri::Window) {
    let (Some(window_state), Ok(scale)) = (win.try_state::<WindowState>(), win.scale_factor()) else {
        return;
    };
    // Fullscreen size isn't a user preference: saving it would make the widget reopen giant.
    let cfg = window_state.cfg();
    // The sidebar's geometry is the edge's, not a preference either.
    if cfg.mini || cfg.sidebar || crate::window::mode::is_max_window(win) {
        return;
    }
    // A minimized window reports the shell's iconic rect (160x28 at -32000), never the size the user chose.
    if win.is_minimized().unwrap_or(false) {
        return;
    }
    let (Ok(phys_pos), Ok(size)) = (win.outer_position(), win.inner_size()) else {
        return;
    };
    let pos = phys_pos.to_logical::<f64>(scale);
    let size = size.to_logical::<f64>(scale);
    let anchored = win
        .app_handle()
        .get_webview_window("main")
        .and_then(|w| crate::window::anchored_position(&w).ok().flatten())
        .is_some_and(|a| close_to(a, (pos.x, pos.y)));
    window_state.change(|c| {
        c.position = (!anchored).then_some((pos.x, pos.y));
        c.physical_position = (!anchored).then_some((phys_pos.x, phys_pos.y));
        let default_size = close_to((size.width, size.height), (DEFAULT_WIDTH, DEFAULT_HEIGHT));
        c.size = (!default_size).then_some((size.width, size.height));
    });
}

#[tauri::command]
pub fn window_config(window_state: State<'_, WindowState>) -> WindowConfig {
    window_state.cfg()
}

#[tauri::command]
pub fn window_set_always_on_top(
    app: tauri::AppHandle,
    window_state: State<'_, WindowState>,
    enabled: bool,
) -> Result<()> {
    if let Some(win) = app.get_webview_window("main") {
        win.set_always_on_top(enabled).map_err(|e| AppError::Io(e.to_string()))?;
    }
    window_state.change(|c| c.always_on_top = enabled);
    Ok(())
}

#[tauri::command]
pub fn window_reset(app: tauri::AppHandle, window_state: State<'_, WindowState>) -> Result<()> {
    window_state.change(|c| {
        c.position = None;
        c.physical_position = None;
        c.size = None;
    });
    if let Some(win) = app.get_webview_window("main") {
        place(&win).map_err(|e| AppError::Io(e.to_string()))?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const SCREEN: Area = (0.0, 0.0, 1920.0, 1040.0);
    const SECOND: Area = (1920.0, 0.0, 1280.0, 1000.0);

    #[test]
    fn position_inside_any_monitor_is_valid() {
        assert!(fits((100.0, 100.0), (420.0, 580.0), &[SCREEN]));
        assert!(fits((2000.0, 300.0), (420.0, 580.0), &[SCREEN, SECOND]));
    }

    #[test]
    fn disconnected_monitor_or_leaking_window_falls_back_to_the_corner() {
        assert!(!fits((2000.0, 300.0), (420.0, 580.0), &[SCREEN]), "window would land off-screen");
        assert!(!fits((1700.0, 100.0), (420.0, 580.0), &[SCREEN]), "half the window is off-screen");
        assert!(!fits((100.0, 100.0), (420.0, 580.0), &[]), "no monitor at all");
    }

    #[test]
    fn mixed_dpi_physical_position_uses_each_monitors_scale() {
        let primary = ((0.0, 0.0, 3840.0, 2100.0), 2.0);
        let secondary = ((3840.0, 0.0, 1920.0, 1040.0), 1.0);
        assert!(fits_physical((3900.0, 100.0), (420.0, 580.0), &[primary, secondary]));
        assert!(!fits_physical((5500.0, 100.0), (420.0, 580.0), &[primary, secondary]));
    }

    #[test]
    fn old_or_empty_config_stays_always_on_top() {
        let cfg: WindowConfig = serde_json::from_str("{}").unwrap();
        assert_eq!(cfg, WindowConfig::default());
        assert!(cfg.always_on_top);
    }

    #[test]
    fn mini_mode_is_off_in_old_files_and_survives_a_round_trip() {
        assert!(!serde_json::from_str::<WindowConfig>(r#"{"posicao":[1.0,2.0]}"#).unwrap().mini);
        let cfg = WindowConfig { mini: true, ..WindowConfig::default() };
        let back: WindowConfig = serde_json::from_str(&serde_json::to_string(&cfg).unwrap()).unwrap();
        assert!(back.mini);
    }

    #[test]
    fn sidebar_is_off_in_old_files_and_survives_a_round_trip() {
        assert!(!serde_json::from_str::<WindowConfig>(r#"{"mini":true}"#).unwrap().sidebar);
        let cfg = WindowConfig { sidebar: true, ..WindowConfig::default() };
        let back: WindowConfig = serde_json::from_str(&serde_json::to_string(&cfg).unwrap()).unwrap();
        assert!(back.sidebar);
    }

    #[test]
    fn sidebar_side_and_monitor_default_to_right_and_the_widgets_own() {
        let cfg: WindowConfig = serde_json::from_str(r#"{"sidebar":true}"#).unwrap();
        assert_eq!((cfg.sidebar_side, cfg.sidebar_monitor), (Side::Right, None));
        let left = WindowConfig { sidebar_side: Side::Left, sidebar_monitor: Some("DELL".into()), ..cfg };
        let text = serde_json::to_string(&left).unwrap();
        assert!(text.contains(r#""sidebar_side":"left""#));
        assert_eq!(serde_json::from_str::<WindowConfig>(&text).unwrap(), left);
    }

    #[test]
    fn legacy_config_deserializes_portuguese_keys() {
        let legacy = r#"{"posicao":[10.0,20.0],"tamanho":[300.0,400.0],"sempre_no_topo":false}"#;
        let cfg: WindowConfig = serde_json::from_str(legacy).unwrap();
        assert_eq!(cfg.position, Some((10.0, 20.0)));
        assert_eq!(cfg.size, Some((300.0, 400.0)));
        assert!(!cfg.always_on_top);
    }

    #[test]
    fn a_size_the_window_cannot_have_falls_back_to_the_default() {
        assert_eq!(
            usable_size(Some((160.0, 28.0))),
            (DEFAULT_WIDTH, DEFAULT_HEIGHT),
            "the iconic rect would reopen the widget as a sliver"
        );
        assert_eq!(usable_size(None), (DEFAULT_WIDTH, DEFAULT_HEIGHT));
        assert_eq!(usable_size(Some((300.0, 900.0))), (DEFAULT_WIDTH, DEFAULT_HEIGHT), "below the declared minimum");
        assert_eq!(usable_size(Some((498.0, 768.0))), (498.0, 768.0));
    }

    #[test]
    fn a_minimized_window_never_saves_its_iconic_geometry() {
        let src = include_str!("state.rs").replace('\r', "");
        let body = &src[src.find("pub fn record(").unwrap()..src.find("#[tauri::command]").unwrap()];
        assert!(body.contains("is_minimized()"), "the 160x28 shell rect would be saved as the widget size");
    }

    #[test]
    fn only_persists_when_something_changed() {
        let dir = std::env::temp_dir().join(format!("canto-janela-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        let j = WindowState::load(&dir);
        j.change(|c| c.always_on_top = true);
        j.save_if_dirty(&dir).unwrap();
        assert!(!path(&dir).exists(), "persisted without any change");
        j.change(|c| c.position = Some((10.0, 20.0)));
        j.save_if_dirty(&dir).unwrap();
        assert_eq!(WindowState::load(&dir).cfg().position, Some((10.0, 20.0)));
        let _ = std::fs::remove_dir_all(&dir);
    }
}
