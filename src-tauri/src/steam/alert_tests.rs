use super::*;

#[test]
fn the_switch_is_sealed_and_survives_a_restart_and_a_password_change() {
    let dir = std::env::temp_dir().join(format!("canto-steam-alert-{}-{}", std::process::id(), now_ms()));
    let st = AppState::new(dir);
    st.create("senha-velha-forte").unwrap();

    let alerts = SteamAlerts::default();
    assert!(!alerts.watching(&st), "off by default");
    alerts.set_watching(&st, true).unwrap();
    // Another process reads the sealed file back.
    assert!(SteamAlerts::default().watching(&st));
    let raw = std::fs::read_to_string(store::steam_deals_path(&st.dir)).unwrap();
    assert!(!raw.contains("watching") && !raw.contains("prices"), "nothing in clear on disk");

    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert!(SteamAlerts::default().watching(&st), "the file was re-sealed with the rest");

    let alerts = SteamAlerts::default();
    alerts.set_watching(&st, false).unwrap();
    assert!(!SteamAlerts::default().watching(&st));
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_locked_vault_answers_no_and_drops_what_was_in_ram() {
    let dir = std::env::temp_dir().join(format!("canto-steam-forget-{}-{}", std::process::id(), now_ms()));
    let st = AppState::new(dir);
    st.create("senha-forte-123").unwrap();
    let alerts = SteamAlerts::default();
    alerts.set_watching(&st, true).unwrap();
    assert!(alerts.watching(&st));

    // Asking while locked must not answer from the copy the open vault left behind.
    st.lock();
    assert!(!alerts.watching(&st), "a locked vault answers no");
    // And that same copy was dropped, so the file is what gets read again after the unlock.
    st.unlock("senha-forte-123").unwrap();
    assert!(alerts.watching(&st), "the file was there all along");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn clock_jump_backward_keeps_alerts_due() {
    let alerts = SteamAlerts::default();
    assert!(alerts.due(10_000));
    alerts.checked(10_000);
    assert!(!alerts.due(10_000 + CHECK_MS - 1));
    assert!(alerts.due(5_000), "clock moving backward must not stall scans");
}

#[test]
fn targets_are_sealed_per_storefront_and_clearable() {
    let dir = std::env::temp_dir().join(format!("canto-steam-target-{}-{}", std::process::id(), now_ms()));
    let st = AppState::new(dir);
    st.create("senha-velha-forte").unwrap();
    let alerts = SteamAlerts::default();
    alerts.set_target(&st, "br", 10, 8000).unwrap();
    alerts.set_target(&st, "br", 20, 3000).unwrap();
    assert_eq!(SteamAlerts::default().targets(&st, "br").len(), 2, "another process reads them back");
    assert!(SteamAlerts::default().targets(&st, "us").is_empty(), "another currency never sees them");
    alerts.set_target(&st, "br", 10, 0).unwrap();
    assert_eq!(alerts.targets(&st, "br").keys().copied().collect::<Vec<_>>(), vec![20]);
    alerts.set_target(&st, "us", 30, 999).unwrap();
    assert_eq!(alerts.targets(&st, "us").len(), 1);
    assert!(alerts.targets(&st, "br").is_empty(), "typing a target in a new store drops the old store's");
    let _ = std::fs::remove_dir_all(&st.dir);
}
