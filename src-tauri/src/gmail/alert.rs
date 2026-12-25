//! Opt-in OS notification for each new unread message Gmail marks as important. The Gmail choices live next to the
//! vault (not secret); the messages are only held in RAM to tell new from already seen.
use std::collections::HashSet;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::Duration;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager, State};

use crate::error::Result;
use crate::gmail::Mail;
use crate::resilient::LockExt;
use crate::vault::AppState;

const TICK: Duration = Duration::from_secs(2 * 60);
const FILE: &str = "gmail_alertas.json";
/// Bounds the remembered ids over a long session; losing them only risks ringing a message already shown.
const MAX_SEEN: usize = 1000;

#[derive(Debug, Clone, Copy, Default, PartialEq, Serialize, Deserialize)]
pub struct Choices {
    /// Notify what Gmail marks as important.
    #[serde(default)]
    pub on: bool,
    /// Show a sign-in code that just arrived on the pill (`code_watch.rs`).
    #[serde(default)]
    pub codes: bool,
}

pub struct GmailAlerts {
    path: PathBuf,
    choices: Mutex<Choices>,
}

impl GmailAlerts {
    pub fn load(dir: &Path) -> Self {
        let saved: Choices = crate::store::read_json(&dir.join(FILE)).ok().flatten().unwrap_or_default();
        Self { path: dir.join(FILE), choices: Mutex::new(saved) }
    }

    pub fn choices(&self) -> Choices {
        *self.choices.lock_safe()
    }

    fn set(&self, choices: Choices) -> Result<Choices> {
        let mut current = self.choices.lock_safe();
        crate::store::write_json_atomic(&self.path, &choices)?;
        *current = choices;
        crate::resilient::wake_watchers();
        Ok(choices)
    }
}

/// Messages not seen on the previous reading. The first reading only learns the inbox: no burst of old mail.
pub fn fresh<'a>(seen: Option<&HashSet<String>>, current: &'a [Mail]) -> Vec<&'a Mail> {
    match seen {
        None => Vec::new(),
        Some(seen) => current.iter().filter(|m| !seen.contains(&m.id)).collect(),
    }
}

/// Ids to remember after a reading: the previous ones too, so a message whose fetch failed this time is not
/// rung again when it comes back. Bounded like invites: cleared once it reaches `MAX_SEEN`.
pub fn remember(prev: Option<&HashSet<String>>, current: &[Mail]) -> HashSet<String> {
    let mut known = prev.filter(|p| p.len() < MAX_SEEN).cloned().unwrap_or_default();
    known.extend(current.iter().map(|m| m.id.clone()));
    known
}

#[tauri::command]
pub fn gmail_alerts_get(alerts: State<'_, GmailAlerts>) -> Choices {
    alerts.choices()
}

#[tauri::command(async)]
pub fn gmail_alerts_set(alerts: State<'_, GmailAlerts>, choices: Choices) -> Result<Choices> {
    alerts.set(choices)
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("gmail-alert", move || {
        let mut seen: Option<(String, HashSet<String>)> = None;
        loop {
            if !app.state::<GmailAlerts>().choices().on {
                seen = None;
            } else {
                let state = app.state::<AppState>();
                if let Ok(token) = crate::google::token::fresh(&state) {
                    let account = state.drive_config().ok().map(|c| c.email).unwrap_or_default();
                    // A failed reading (locked vault, offline) keeps what was seen: no repeat when it comes back.
                    if let Ok(summary) = crate::gmail::summary(&token) {
                        let prev = seen.as_ref().filter(|(e, _)| *e == account).map(|(_, s)| s);
                        for mail in fresh(prev, &summary.important) {
                            let title = crate::lang::tr("E-mail importante", "Important email");
                            crate::notification::notify_os(&app, title, &format!("{}: {}", mail.from, mail.subject));
                        }
                        let next = remember(prev, &summary.important);
                        seen = Some((account, next));
                    }
                }
            }
            std::thread::sleep(TICK);
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    fn mail(id: &str) -> Mail {
        Mail { id: id.into(), ..Default::default() }
    }

    #[test]
    fn only_messages_after_the_first_reading_ring() {
        let inbox = [mail("a"), mail("b")];
        assert!(fresh(None, &inbox).is_empty(), "the first reading only learns the inbox");
        let seen: HashSet<String> = ["a".to_string()].into();
        let new: Vec<&str> = fresh(Some(&seen), &inbox).iter().map(|m| m.id.as_str()).collect();
        assert_eq!(new, ["b"]);
    }

    #[test]
    fn a_message_whose_fetch_failed_is_not_rung_again() {
        let seen: HashSet<String> = ["m".to_string()].into();
        let partial = [mail("a")];
        let next = remember(Some(&seen), &partial);
        assert!(next.contains("m"), "a failed fetch must not make the message look new");
        assert!(fresh(Some(&next), &[mail("m")]).is_empty());
    }

    #[test]
    fn the_remembered_set_is_bounded() {
        let full: HashSet<String> = (0..MAX_SEEN).map(|i| i.to_string()).collect();
        let next = remember(Some(&full), &[mail("a")]);
        assert_eq!(next, HashSet::from(["a".to_string()]));
    }

    #[test]
    fn the_choice_survives_a_restart() {
        let dir = std::env::temp_dir().join(format!("canto-gmail-alerts-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        assert_eq!(GmailAlerts::load(&dir).choices(), Choices::default(), "off until the user turns it on");
        GmailAlerts::load(&dir).set(Choices { on: false, codes: true }).unwrap();
        assert_eq!(GmailAlerts::load(&dir).choices(), Choices { on: false, codes: true });
        std::fs::write(dir.join(FILE), r#"{"on":true}"#).unwrap();
        assert_eq!(
            GmailAlerts::load(&dir).choices(),
            Choices { on: true, codes: false },
            "a file from before the codes"
        );
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
