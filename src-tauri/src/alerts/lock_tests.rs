use super::*;
use crate::calendar::{Attachment, Guest};

fn rich_meeting() -> AgendaItem {
    AgendaItem {
        id: "evt-arch".into(),
        title: "Revisão de arquitetura".into(),
        start: "2026-10-09T14:00:00-03:00".into(),
        end: "2026-10-09T15:00:00-03:00".into(),
        location: "Sala Orion".into(),
        meet: "https://meet.example.com/abc".into(),
        link: "https://calendar.example.com/event".into(),
        organizer: "Ana Exemplo".into(),
        organizer_email: "ana@example.com".into(),
        creator: "Ana Exemplo".into(),
        description: "Pauta confidencial".into(),
        description_html: "<b>Pauta confidencial</b>".into(),
        guests: 300,
        attendees: vec![Guest { name: "Ana Exemplo".into(), ..Default::default() }],
        attachments: vec![Attachment { title: "Notas".into(), ..Default::default() }],
        response: "accepted".into(),
        tag: "severe".into(),
        calendar: "Trabalho".into(),
        ..Default::default()
    }
}

#[test]
fn a_locked_meeting_keeps_time_and_join_without_private_details() {
    let slim = scrub_event(rich_meeting(), true).unwrap();
    assert_eq!(slim.title, "Revisão de arquitetura");
    assert_eq!((slim.start.as_str(), slim.end.as_str()), ("2026-10-09T14:00:00-03:00", "2026-10-09T15:00:00-03:00"));
    assert_eq!((slim.location.as_str(), slim.meet.as_str()), ("Sala Orion", "https://meet.example.com/abc"));
    assert!(private_free(&slim), "locked alerts keep no private details at all");
    assert!(slim.description.is_empty() && slim.description_html.is_empty());
    assert!(slim.guests == 0 && slim.attendees.is_empty() && slim.attachments.is_empty());
    assert!(slim.organizer.is_empty() && slim.organizer_email.is_empty() && slim.creator.is_empty());
    assert!(slim.response.is_empty() && slim.tag.is_empty() && slim.calendar.is_empty());
}

#[test]
fn an_unlocked_alert_keeps_its_details() {
    let full = scrub_event(rich_meeting(), false).unwrap();
    assert_eq!((full.description.as_str(), full.guests, full.attendees.len()), ("Pauta confidencial", 300, 1));
    assert!(!private_free(&full));
}

#[test]
fn a_locked_read_drops_rich_cards_and_keeps_slim_ones() {
    let rich = rich_meeting();
    let slim = scrub_event(rich.clone(), true).unwrap();
    let visible = readable_list(vec![rich.clone(), slim.clone()], true);
    assert_eq!(visible.len(), 1, "a stale confidential card must not cross the IPC while locked");
    assert_eq!(visible[0].id, slim.id);
    assert!(visible[0].description.is_empty() && visible[0].attendees.is_empty());
    assert_eq!(readable_list(vec![rich, slim], false).len(), 2, "an unlocked vault still gets everything");
}

#[test]
fn private_non_meeting_alerts_never_ring_over_the_lock() {
    for id in ["task:t1", "pr:ci:acme/atlas#1", "mention:m1", "digest:morning", "invite:evt-2", "birthday:today"] {
        let event = AgendaItem { id: id.into(), title: "Dado privado".into(), ..Default::default() };
        assert!(!private_free(&event), "{id} must not cross the locked IPC");
        assert!(scrub_event(event.clone(), true).is_none(), "{id} must wait for the unlock");
        assert!(readable_list(vec![event], true).is_empty());
    }
    let mention = AgendaItem {
        id: "mention:m1".into(),
        title: "PR comentado".into(),
        sender: Some(Default::default()),
        ..Default::default()
    };
    let invite = AgendaItem { id: "invite:evt-2".into(), title: "Planejamento".into(), ..Default::default() };
    let task = AgendaItem { id: "task:t1".into(), title: "Enviar relatório".into(), ..Default::default() };
    assert!(readable_list(vec![mention, invite, task], true).is_empty());
}

#[test]
fn public_alerts_keep_their_details_while_locked() {
    let outage = AgendaItem {
        id: "status:aurora".into(),
        title: "Aurora Cloud".into(),
        description: "Armazenamento: leituras falhando em uma região".into(),
        tag: "critical".into(),
        ..Default::default()
    };
    let weather = AgendaItem {
        id: "weather:rain".into(),
        title: "Chuva".into(),
        description: "Leve um guarda-chuva".into(),
        organizer: "20 mm".into(),
        ..Default::default()
    };
    let kept = scrub_event(outage.clone(), true).unwrap();
    assert_eq!(
        (kept.description.as_str(), kept.tag.as_str()),
        ("Armazenamento: leituras falhando em uma região", "critical")
    );
    assert_eq!(scrub_event(weather.clone(), true).unwrap().description, "Leve um guarda-chuva");
    assert_eq!(readable_list(vec![outage, weather], true).len(), 2);
}

#[test]
fn every_lock_entry_point_wipes_before_the_ui_is_told() {
    let lock = include_str!("lock.rs");
    for needle in [
        "take_all_alerts(app)",
        "log.clear()",
        "auto.clear()",
        "publish(None, true)",
        "tray_agenda::refresh(app, true)",
        "tray_live::clear_locked(app)",
        "widgets::news(app)",
        "wake_watchers()",
    ] {
        assert!(lock.contains(needle), "wipe_on_lock is missing {needle}");
    }
    let commands = include_str!("../commands.rs");
    let vault_lock = &commands[commands.find("pub fn vault_lock(").unwrap()..];
    assert!(vault_lock[..vault_lock.find("\n}").unwrap()].contains("alerts::lock::lock_vault"));
    let background = include_str!("../background.rs");
    let idle =
        &background[background.find("fn watch_idle(").unwrap()..background.find("pub fn lock_from_tray(").unwrap()];
    assert!(idle.contains("wipe_on_lock(&app)"), "auto-lock must wipe alerts too");
    let tray = &background[background.find("pub fn lock_from_tray(").unwrap()..];
    assert!(tray[..tray.find("\n}").unwrap()].contains("wipe_on_lock(app)"), "tray lock must wipe alerts too");
}

#[test]
fn the_window_scrubs_new_alerts_and_gates_locked_reads() {
    let window = include_str!("../window/mod.rs");
    let open = &window[window.find("pub fn open_alert(").unwrap()..window.find("pub fn present_pending(").unwrap()];
    let notify = open.find("notification::send(app, &event)").unwrap();
    assert!(
        open[..notify].matches("alerts::lock::scrub(app, event)").count() >= 2,
        "a lock must be checked before notifying"
    );
    assert!(open.contains("scrub_event(event, !state.is_unlocked())"), "a lock racing the push must still slim it");
    let present = &window[window.find("pub fn present_pending(").unwrap()..window.find("pub fn alert_list(").unwrap()];
    assert!(present.contains("alerts::lock::presentable(app)"), "a stale card could pop up over the lock");
    let list = &window[window.find("pub fn alert_list(").unwrap()..window.find("/// The pill was turned on").unwrap()];
    assert!(list.contains("alerts::lock::readable(app"), "alert_payload would hand out private details while locked");
    let settle = &window[window.find("pub fn settle_alert(").unwrap()..window.find("fn hide_alert_window(").unwrap()];
    assert!(settle.contains("alerts::lock::readable(app"), "alert_settle would hand out private details while locked");
    let snapshot = include_str!("../strip/snapshot.rs");
    assert!(snapshot.contains("if on(\"event\") && unlocked"), "the pill could show stale meeting titles while locked");
    assert!(snapshot.contains("if on(\"tasks\") && unlocked"), "the pill could show task titles while locked");
}

#[test]
fn the_meeting_watcher_discards_a_fetch_that_finished_after_the_lock() {
    let src = include_str!("../meeting_alert.rs");
    let watch = &src[src.find("pub fn watch(").unwrap()..src.find("fn fetch(").unwrap()];
    let rest = &watch[watch.find("let fresh = fetch(&app)").unwrap()..];
    let recheck = rest.find("is_unlocked()").expect("the lock must be rechecked after the fetch");
    let filter = rest.find("fresh.filter(|_| !locked)").expect("a late fetch must be discarded");
    assert!(recheck < filter && filter < rest.find("publish(").unwrap(), "publish must see the lock after the fetch");
}

#[test]
fn the_tray_drops_meeting_titles_immediately_and_wakes_on_lock() {
    let tray = include_str!("../tray_live.rs");
    let clear = &tray[tray.find("pub fn clear_locked(").unwrap()..tray.find("fn tick(").unwrap()];
    assert!(clear.contains("*state.next_meeting.lock_safe() = None"), "the join item would keep the meeting title");
    assert!(clear.contains("update_menu(app, None)"), "the join menu must be cleared before the next tick");
    assert!(clear.contains("tray_agenda::refresh(app, true)"), "today's agenda rows would stay in the tray");
    assert!(tray.contains("wait_watchers(seen, Some(TICK))"), "the tray watcher must wake when the vault locks");
}

#[test]
fn the_log_command_and_recorder_refuse_locked_entries() {
    let log = include_str!("../alert_log.rs");
    let code = &log[..log.find("#[cfg(test)]").unwrap()];
    let command = &code[code.find("pub fn alert_log(").unwrap()..];
    assert!(command.contains("is_unlocked()") && command.contains("Vec::new()"), "locked alert_log must answer empty");
    let record = &code[code.find("pub fn record(").unwrap()..code.find("#[tauri::command]").unwrap()];
    assert!(record.contains("is_unlocked()"), "closing a locked alert must not keep it in the log");
}
