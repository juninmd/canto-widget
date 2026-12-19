use std::path::{Path, PathBuf};
use std::str::FromStr;
use std::sync::Mutex;

use serde::{Deserialize, Serialize};
use tauri::{Manager, State};
use tauri_plugin_global_shortcut::{Code, GlobalShortcutExt, Modifiers, Shortcut, ShortcutState};

use crate::error::AppError;
use crate::resilient::LockExt;
use crate::{capture, paste_plain, tray_live, window};

const FILE: &str = "atalho.json";

#[derive(Default, Serialize, Deserialize)]
struct Saved {
    #[serde(default)]
    toggle: Option<String>,
}

/// The show/hide shortcut in force: the default, or the one the user chose in Ajustes (kept in `atalho.json`).
pub struct ToggleShortcut {
    path: PathBuf,
    current: Mutex<Shortcut>,
    label: Mutex<String>,
}

impl ToggleShortcut {
    pub fn load(dir: &Path) -> Self {
        let path = dir.join(FILE);
        let saved: Saved = crate::store::read_json(&path).ok().flatten().unwrap_or_default();
        let chosen = saved.toggle.and_then(|text| validate(&text).ok().map(|s| (s, text)));
        let (shortcut, label) = chosen.unwrap_or_else(|| (toggle_shortcut(), TOGGLE_SHORTCUT_LABEL.to_string()));
        Self { path, current: Mutex::new(shortcut), label: Mutex::new(label) }
    }

    pub fn label(&self) -> String {
        self.label.lock_safe().clone()
    }
}

/// Accepts "Ctrl+Alt+Space"-style text. A shortcut with no modifier would swallow a plain key everywhere, and one
/// that another Canto shortcut already owns would silently shadow it.
fn validate(text: &str) -> crate::error::Result<Shortcut> {
    let shortcut = Shortcut::from_str(text.trim())
        .map_err(|_| AppError::Config(format!("{}: {text}", crate::lang::tr("atalho inválido", "invalid shortcut"))))?;
    if shortcut.mods.is_empty() {
        return Err(AppError::Config(
            crate::lang::tr(
                "use ao menos uma tecla modificadora (Ctrl, Alt, Shift ou Cmd)",
                "use at least one modifier key (Ctrl, Alt, Shift or Cmd)",
            )
            .into(),
        ));
    }
    let taken = [join_shortcut(), join_fallback_shortcut(), paste_plain_shortcut(), capture_shortcut()];
    if taken.contains(&shortcut) {
        return Err(AppError::Config(
            crate::lang::tr(
                "esse atalho já é usado por outra ação do Canto",
                "that shortcut is already used by another Canto action",
            )
            .into(),
        ));
    }
    Ok(shortcut)
}

#[derive(Clone, Serialize)]
pub struct ToggleInfo {
    pub accelerator: String,
    pub default: String,
}

fn info(state: &ToggleShortcut) -> ToggleInfo {
    ToggleInfo { accelerator: state.label(), default: TOGGLE_SHORTCUT_LABEL.to_string() }
}

#[tauri::command]
pub fn toggle_shortcut_get(state: State<'_, ToggleShortcut>) -> ToggleInfo {
    info(&state)
}

/// Empty text restores the default. The new shortcut is registered before the old one is released, so a refusal
/// (taken by another app) leaves the working one in place.
#[tauri::command(async)]
pub async fn toggle_shortcut_set(app: tauri::AppHandle, accelerator: String) -> crate::error::Result<ToggleInfo> {
    crate::blocking::run(move || {
        let state = app.state::<ToggleShortcut>();
        let text = accelerator.trim();
        let (next, label) = if text.is_empty() {
            (toggle_shortcut(), TOGGLE_SHORTCUT_LABEL.to_string())
        } else {
            (validate(text)?, text.to_string())
        };
        let mut current = state.current.lock_safe();
        if *current != next {
            app.global_shortcut().register(next).map_err(|e| {
                AppError::Config(format!("{}: {e}", crate::lang::tr("atalho indisponível", "shortcut unavailable")))
            })?;
            let _ = app.global_shortcut().unregister(*current);
            *current = next;
        }
        let saved = Saved { toggle: (!text.is_empty()).then(|| label.clone()) };
        crate::store::write_json_atomic(&state.path, &saved)?;
        *state.label.lock_safe() = label;
        drop(current);
        crate::lang::refresh_toggle_label(&app);
        Ok(info(&state))
    })
    .await
}

// Win+F, Cmd+F and Super+F belong to the system, so the default sits on the Ctrl+Alt (Ctrl+Cmd on macOS) family.
fn toggle_shortcut() -> Shortcut {
    #[cfg(target_os = "macos")]
    let mods = Modifiers::SUPER | Modifiers::CONTROL;
    #[cfg(not(target_os = "macos"))]
    let mods = Modifiers::CONTROL | Modifiers::ALT;
    Shortcut::new(Some(mods), Code::KeyC)
}

pub const TOGGLE_SHORTCUT_LABEL: &str = if cfg!(target_os = "macos") { "Ctrl+Cmd+C" } else { "Ctrl+Alt+C" };

fn join_shortcut() -> Shortcut {
    #[cfg(target_os = "macos")]
    let mods = Modifiers::SUPER | Modifiers::CONTROL;
    #[cfg(not(target_os = "macos"))]
    let mods = Modifiers::CONTROL | Modifiers::ALT;
    Shortcut::new(Some(mods), Code::KeyM)
}

fn join_fallback_shortcut() -> Shortcut {
    #[cfg(target_os = "macos")]
    let mods = Modifiers::SUPER | Modifiers::CONTROL | Modifiers::SHIFT;
    #[cfg(not(target_os = "macos"))]
    let mods = Modifiers::CONTROL | Modifiers::ALT | Modifiers::SHIFT;
    Shortcut::new(Some(mods), Code::KeyM)
}

const JOIN_LABEL: &str = if cfg!(target_os = "macos") { "Ctrl+Cmd+M" } else { "Ctrl+Alt+M" };
const JOIN_FALLBACK_LABEL: &str = if cfg!(target_os = "macos") { "Ctrl+Cmd+Shift+M" } else { "Ctrl+Alt+Shift+M" };

fn paste_plain_shortcut() -> Shortcut {
    #[cfg(target_os = "macos")]
    let mods = Modifiers::SUPER | Modifiers::CONTROL;
    #[cfg(not(target_os = "macos"))]
    let mods = Modifiers::CONTROL | Modifiers::ALT;
    Shortcut::new(Some(mods), Code::KeyV)
}

const PASTE_PLAIN_LABEL: &str = if cfg!(target_os = "macos") { "Ctrl+Cmd+V" } else { "Ctrl+Alt+V" };

fn capture_shortcut() -> Shortcut {
    #[cfg(target_os = "macos")]
    let mods = Modifiers::SUPER | Modifiers::CONTROL;
    #[cfg(not(target_os = "macos"))]
    let mods = Modifiers::CONTROL | Modifiers::ALT;
    Shortcut::new(Some(mods), Code::KeyN)
}

const CAPTURE_LABEL: &str = if cfg!(target_os = "macos") { "Ctrl+Cmd+N" } else { "Ctrl+Alt+N" };

fn register_with_fallback<E>(
    primary: Shortcut,
    fallback: Shortcut,
    mut register: impl FnMut(Shortcut) -> Result<(), E>,
) -> Result<Shortcut, (E, E)> {
    match register(primary) {
        Ok(()) => Ok(primary),
        Err(primary_error) => match register(fallback) {
            Ok(()) => Ok(fallback),
            Err(fallback_error) => Err((primary_error, fallback_error)),
        },
    }
}

pub fn register(app: &tauri::AppHandle) -> tauri::Result<()> {
    let (join, join_fallback, paste_plain, capture) =
        (join_shortcut(), join_fallback_shortcut(), paste_plain_shortcut(), capture_shortcut());
    app.plugin(
        tauri_plugin_global_shortcut::Builder::new()
            .with_handler(move |app, shortcut, event| {
                if event.state != ShortcutState::Pressed {
                    return;
                }
                if *shortcut == *app.state::<ToggleShortcut>().current.lock_safe() {
                    let _ = window::toggle(app);
                } else if shortcut == &join || shortcut == &join_fallback {
                    tray_live::join_next_meeting(app);
                } else if shortcut == &paste_plain {
                    paste_plain::strip_formatting(app);
                } else if shortcut == &capture {
                    let _ = capture::open(app);
                }
            })
            .build(),
    )?;

    let toggle = *app.state::<ToggleShortcut>().current.lock_safe();
    for (shortcut, label) in
        [(toggle, "mostrar/esconder"), (paste_plain_shortcut(), PASTE_PLAIN_LABEL), (capture_shortcut(), CAPTURE_LABEL)]
    {
        if let Err(error) = app.global_shortcut().register(shortcut) {
            eprintln!("atalho global indisponivel ({label}): {error}");
        }
    }

    if let Err((primary, fallback)) = register_with_fallback(join_shortcut(), join_fallback_shortcut(), |shortcut| {
        app.global_shortcut().register(shortcut)
    }) {
        eprintln!("atalhos de reuniao indisponiveis ({JOIN_LABEL}: {primary}; {JOIN_FALLBACK_LABEL}: {fallback})");
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_chosen_shortcut_needs_a_modifier_and_must_not_steal_another_action() {
        assert!(validate("Ctrl+Shift+Space").is_ok());
        assert!(validate("Space").is_err(), "a bare key would be swallowed system-wide");
        let capture = if cfg!(target_os = "macos") { "Ctrl+Super+N" } else { "Ctrl+Alt+N" };
        assert!(validate(capture).is_err(), "quick capture already owns it");
        assert!(validate("nonsense+++").is_err());
    }

    #[test]
    fn the_choice_survives_a_restart_and_a_bad_file_falls_back_to_the_default() {
        let dir = std::env::temp_dir().join(format!("canto-atalho-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join(FILE), r#"{"toggle":"Ctrl+Shift+Space"}"#).unwrap();
        assert_eq!(ToggleShortcut::load(&dir).label(), "Ctrl+Shift+Space");
        std::fs::write(dir.join(FILE), r#"{"toggle":"Space"}"#).unwrap();
        assert_eq!(ToggleShortcut::load(&dir).label(), TOGGLE_SHORTCUT_LABEL);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn capture_shortcut_does_not_clash_with_the_others() {
        let all = [toggle_shortcut(), join_shortcut(), join_fallback_shortcut(), paste_plain_shortcut()];
        assert!(all.iter().all(|s| *s != capture_shortcut()));
        let others = [join_shortcut(), join_fallback_shortcut(), paste_plain_shortcut(), capture_shortcut()];
        assert!(others.iter().all(|s| *s != toggle_shortcut()), "the default show/hide shortcut is free");
        assert!(validate(TOGGLE_SHORTCUT_LABEL.replace("Cmd", "Super").as_str()).is_ok());
    }

    #[test]
    fn meeting_shortcut_uses_fallback_when_primary_is_taken() {
        let primary = join_shortcut();
        let fallback = join_fallback_shortcut();
        let mut attempts = Vec::new();

        let selected = register_with_fallback(primary, fallback, |shortcut| {
            attempts.push(shortcut);
            if shortcut == primary {
                Err("ocupado")
            } else {
                Ok(())
            }
        });

        assert_eq!(selected, Ok(fallback));
        assert_eq!(attempts, vec![primary, fallback]);
    }

    #[test]
    fn meeting_shortcut_does_not_reserve_fallback_when_primary_works() {
        let primary = join_shortcut();
        let fallback = join_fallback_shortcut();
        let mut attempts = Vec::new();

        let selected = register_with_fallback(primary, fallback, |shortcut| {
            attempts.push(shortcut);
            Ok::<_, ()>(())
        });

        assert_eq!(selected, Ok(primary));
        assert_eq!(attempts, vec![primary]);
    }
}
