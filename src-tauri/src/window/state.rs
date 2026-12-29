use crate::resilient::LockExt;
use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::{LogicalPosition, LogicalSize, Manager, State, WebviewWindow};

use crate::error::{AppError, Result};
use crate::store;
use crate::window::fit;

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
    /// What `place` chose on its own, so it is never saved over what the user chose.
    pub fallback: Mutex<fit::Fallback>,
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
    let wanted = usable_size(cfg.size);
    window_state.fallback.lock_safe().placing();
    #[cfg(not(target_os = "macos"))]
    if let Some((px, py)) = cfg.physical_position.filter(|&(px, py)| {
        let areas = physical_areas(win);
        fits_physical((f64::from(px), f64::from(py)), wanted, &areas)
    }) {
        crate::window::fit::restore_limits(win, wanted)?;
        // Move before sizing so the target monitor's scale factor applies to LogicalSize.
        win.set_position(tauri::PhysicalPosition::new(px, py))?;
        return win.set_size(LogicalSize::new(wanted.0, wanted.1));
    }
    let size = fit::on_monitor(win, wanted)?;
    crate::window::fit::restore_limits(win, size)?;
    win.set_size(LogicalSize::new(size.0, size.1))?;
    let kept = cfg.position.filter(|&p| fits(p, size, &areas(win)));
    let corner = if kept.is_none() { crate::window::anchored_position_sized(win, Some(size))? } else { None };
    window_state
        .fallback
        .lock_safe()
        .chose((size != wanted).then_some(size), corner.filter(|_| cfg.position.is_some()));
    match kept {
        Some((x, y)) => win.set_position(LogicalPosition::new(x, y)),
        None => crate::window::anchor_bottom_right_sized(win, Some(size)),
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
    // The system moves windows while a monitor comes, goes or changes size, and `place` makes its own events.
    if window_state.fallback.lock_safe().settling() || crate::window::screens::changing(win.app_handle()) {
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
    let (size_ours, corner_ours) = window_state.fallback.lock_safe().ours((size.width, size.height), (pos.x, pos.y));
    window_state.change(|c| {
        if !corner_ours {
            c.position = (!anchored).then_some((pos.x, pos.y));
            c.physical_position = (!anchored).then_some((phys_pos.x, phys_pos.y));
        }
        if !size_ours {
            let default_size = close_to((size.width, size.height), (DEFAULT_WIDTH, DEFAULT_HEIGHT));
            c.size = (!default_size).then_some((size.width, size.height));
        }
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
#[path = "state_tests.rs"]
mod tests;
