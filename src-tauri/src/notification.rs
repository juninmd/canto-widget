//! System notification alongside the window alert: arrives even with the widget covered.
use tauri_plugin_notification::NotificationExt;

use crate::calendar::AgendaItem;

/// Same prefix the UI puts on the reminder id (`PREFIXO_TAREFA` in `lembretes.ts`).
pub const TASK_PREFIX: &str = "task:";
/// Same prefix as `STATUS_PREFIX` in the UI's `Alert.tsx`.
pub const STATUS_PREFIX: &str = "status:";
/// Same prefix as `MODEL_PREFIX` in the UI's `alerts.ts`: a model entered or climbed in the AI top 10.
pub const MODEL_PREFIX: &str = "model:";
/// Same prefix as `PR_PREFIX` in the UI's `alerts.ts`: one of the user's own PRs has red CI or no review for too long.
pub const PR_PREFIX: &str = "pr:";
/// Same prefix as `MENTION_PREFIX` in the UI's `alerts.ts`: someone @-mentioned the user on GitHub or GitLab.
pub const MENTION_PREFIX: &str = "mention:";
/// Same prefix as `DIGEST_PREFIX` in the UI's `alerts.ts`: the morning summary of the day.
pub const DIGEST_PREFIX: &str = "digest:";
/// Same prefix as `WEATHER_PREFIX` in the UI's `alerts.ts`: the forecast asks for an umbrella, water, a jacket...
pub const WEATHER_PREFIX: &str = "weather:";
/// Same prefix as `SYSTEM_PREFIX` in the UI's `alerts.ts`: memory, disk, CPU or battery need attention.
pub const SYSTEM_PREFIX: &str = "system:";
/// Same prefix as `INVITE_PREFIX` in the UI's `alerts.ts`: someone invited the user to an event.
pub const INVITE_PREFIX: &str = "invite:";
/// Same prefix as `BIRTHDAY_PREFIX` in the UI's `alerts.ts`: a contact has a birthday today or tomorrow.
pub const BIRTHDAY_PREFIX: &str = "birthday:";

pub fn content(event: &AgendaItem) -> (&'static str, String) {
    if event.id.starts_with(TASK_PREFIX) {
        return (crate::lang::tr("Lembrete de tarefa", "Task reminder"), event.title.clone());
    }
    if event.id.starts_with(STATUS_PREFIX) {
        return (
            crate::lang::tr("Serviço com problema", "Service issue"),
            format!("{}: {}", event.title, event.description),
        );
    }
    if event.id.starts_with(MODEL_PREFIX) {
        return (crate::lang::tr("Modelo de IA", "AI model"), format!("{}: {}", event.title, event.tag));
    }
    if event.id.starts_with(WEATHER_PREFIX) {
        return (crate::lang::tr("Clima", "Weather"), format!("{}: {}", event.title, event.description));
    }
    if event.id.starts_with(SYSTEM_PREFIX) {
        return (crate::lang::tr("Sistema", "System"), format!("{}: {}", event.title, event.description));
    }
    if event.id.starts_with(INVITE_PREFIX) {
        let who = if event.organizer.is_empty() { String::new() } else { format!(" · {}", event.organizer) };
        return (crate::lang::tr("Novo convite", "New invite"), format!("{}{who}", event.title));
    }
    if event.id.starts_with(DIGEST_PREFIX) {
        let lines = event.description.lines().collect::<Vec<_>>().join(" · ");
        return (crate::lang::tr("Resumo do dia", "Day summary"), lines);
    }
    if event.id.starts_with(BIRTHDAY_PREFIX) {
        let lines = std::iter::once(event.title.as_str()).chain(event.description.lines()).collect::<Vec<_>>();
        return (crate::lang::tr("Aniversário", "Birthday"), lines.join(" · "));
    }
    if event.id.starts_with(MENTION_PREFIX) {
        let body = format!("{} {}", event.organizer, event.title).trim().to_string();
        return (crate::lang::tr("Você foi mencionado", "You were mentioned"), body);
    }
    if event.id.starts_with(PR_PREFIX) {
        let tr = crate::lang::tr;
        let title = match event.tag.as_str() {
            "ci" => tr("CI falhou", "CI failed"),
            "approved" => tr("PR aprovado", "PR approved"),
            "changes" => tr("Mudanças pedidas", "Changes requested"),
            "ready" => tr("Pronto para merge", "Ready to merge"),
            "conflict" => tr("Conflito no PR", "PR conflict"),
            "comment" => tr("Novo comentário", "New comment"),
            "assigned" => tr("Atribuído a você", "Assigned to you"),
            "others" => tr("PR de terceiro", "Pull request from someone else"),
            "reply" => tr("Resposta na conversa", "Reply in a thread"),
            "updates" => tr("Novidades nos seus PRs", "Updates on your PRs"),
            _ => tr("PR sem revisão", "PR without a review"),
        };
        let head = format!("{} {}", event.organizer, event.title).trim().to_string();
        // What someone said is the point of these; for CI and "no review" the title already tells it.
        let says =
            matches!(event.tag.as_str(), "approved" | "changes" | "ready" | "comment" | "reply" | "updates" | "others");
        let detail = event.description.split_whitespace().collect::<Vec<_>>().join(" ");
        let body = if says && !detail.is_empty() {
            format!("{head}\n{}", detail.chars().take(140).collect::<String>()).trim().to_string()
        } else {
            head
        };
        return (title, body);
    }
    let body = match event.location.trim() {
        "" => event.title.clone(),
        location => format!("{} · {location}", event.title),
    };
    (crate::lang::tr("Reunião começando", "Meeting starting"), body)
}

pub fn send(app: &tauri::AppHandle, event: &AgendaItem) {
    let (title, body) = content(event);
    notify_os(app, title, &body);
}

/// Android 13+ and iOS keep notifications off until the person agrees; the system dialog only shows while undecided.
#[cfg(mobile)]
pub fn ask_permission(app: tauri::AppHandle) {
    std::thread::spawn(move || {
        if let Err(e) = app.notification().request_permission() {
            eprintln!("permissao de notificacao falhou: {e}");
        }
    });
}

/// The only way to an OS notification, so do not disturb covers every kind. Best effort: a denied or
/// unavailable notification must not block the window alert.
pub fn notify_os(app: &tauri::AppHandle, title: &str, body: &str) {
    if crate::do_not_disturb::quiet(app) {
        return;
    }
    // A toast over a full-screen game can minimize it; the pop-up rings once the game is gone.
    if crate::fullscreen_guard::holding(app) {
        return;
    }
    if let Err(e) = app.notification().builder().title(title).body(body).show() {
        eprintln!("notificacao do sistema falhou: {e}");
    }
}

#[cfg(test)]
#[path = "notification_tests.rs"]
mod tests;
