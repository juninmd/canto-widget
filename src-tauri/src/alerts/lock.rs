//! Lock is the privacy boundary: pending alerts, their log, auto-close cards and tray copies leave with the key.
//! A meeting still rings while locked, but only with the time, title, place and Join link.
use tauri::{AppHandle, Manager};

use crate::calendar::AgendaItem;
use crate::vault::AppState;

/// Alerts from public or local sources keep their details even locked; the vault is not the source.
fn public_alert(id: &str) -> bool {
    use crate::notification::{MODEL_PREFIX, STATUS_PREFIX, SYSTEM_PREFIX, WEATHER_PREFIX};
    [STATUS_PREFIX, MODEL_PREFIX, WEATHER_PREFIX, SYSTEM_PREFIX].iter().any(|p| id.starts_with(p))
}

/// Calendar events (and invites) have no alert prefix; task, PR, mention, summary and birthday alerts do.
fn meeting_alert_id(id: &str) -> bool {
    use crate::notification::{BIRTHDAY_PREFIX, DIGEST_PREFIX, INVITE_PREFIX, MENTION_PREFIX, PR_PREFIX, TASK_PREFIX};
    let private = [TASK_PREFIX, PR_PREFIX, MENTION_PREFIX, DIGEST_PREFIX, INVITE_PREFIX, BIRTHDAY_PREFIX];
    !private.iter().any(|p| id.starts_with(p))
}

/// New alerts while locked: public ones stay whole, meetings keep only time/join, the rest wait for the unlock.
pub fn scrub_event(event: AgendaItem, locked: bool) -> Option<AgendaItem> {
    if !locked || public_alert(&event.id) {
        return Some(event);
    }
    meeting_alert_id(&event.id).then(|| crate::meeting_alert::slim(&event))
}

pub fn scrub(app: &AppHandle, event: AgendaItem) -> Option<AgendaItem> {
    scrub_event(event, locked(app))
}

pub fn locked(app: &AppHandle) -> bool {
    app.try_state::<AppState>().is_some_and(|state| !state.is_unlocked())
}

fn no_private_fields(event: &AgendaItem) -> bool {
    event.organizer.is_empty()
        && event.organizer_email.is_empty()
        && event.creator.is_empty()
        && event.description.is_empty()
        && event.description_html.is_empty()
        && event.guests == 0
        && event.attachments.is_empty()
        && event.response.is_empty()
        && event.attendees.is_empty()
        && event.tag.is_empty()
        && event.sender.is_none()
        && event.calendar.is_empty()
        && event.people.is_empty()
}

/// True when the alert may cross IPC while locked: public kinds, or a meeting that never carried private details.
pub fn private_free(event: &AgendaItem) -> bool {
    public_alert(&event.id) || (meeting_alert_id(&event.id) && no_private_fields(event))
}

/// A locked read drops stale rich cards and private kinds; new locked meetings are already slim.
pub fn readable_list(list: Vec<AgendaItem>, locked: bool) -> Vec<AgendaItem> {
    if locked {
        list.into_iter().filter(private_free).collect()
    } else {
        list
    }
}

pub fn readable(app: &AppHandle, list: Vec<AgendaItem>) -> Vec<AgendaItem> {
    readable_list(list, locked(app))
}

/// While locked, only alerts allowed by `private_free` may reach the pop-up.
pub fn presentable(app: &AppHandle) -> bool {
    !locked(app) || !crate::window::alert_list(app).is_empty()
}

/// Drops pending alerts, history, auto-close cards and tray copies on the lock transition.
pub fn wipe_on_lock(app: &AppHandle) {
    let _ = crate::window::take_all_alerts(app);
    if let Some(log) = app.try_state::<crate::alert_log::AlertLog>() {
        log.clear();
    }
    if let Some(auto) = app.try_state::<crate::alert_auto_close::AutoCloseState>() {
        auto.clear();
    }
    if let Some(up) = app.try_state::<crate::calendar::meeting_cache::Upcoming>() {
        up.publish(None, true);
    }
    #[cfg(desktop)]
    crate::tray_agenda::refresh(app, true);
    #[cfg(desktop)]
    crate::tray_live::clear_locked(app);
    #[cfg(desktop)]
    crate::widgets::news(app);
    crate::resilient::wake_watchers();
}

/// Lock transition shared by the command and the tray: the key goes first, then everything alert-like.
pub fn lock_vault(app: &AppHandle, state: &AppState) {
    state.lock();
    wipe_on_lock(app);
}

#[cfg(test)]
#[path = "lock_tests.rs"]
mod tests;
