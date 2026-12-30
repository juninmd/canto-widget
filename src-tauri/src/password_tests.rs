use super::*;
use crate::clipboard::ClipHistory;
use crate::drive::cmd::DriveConfig;

fn state(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-password-{name}-{}-{}", std::process::id(), now_ms()));
    let _ = std::fs::remove_dir_all(&dir);
    let st = AppState::new(dir);
    st.create("senha-velha-forte").unwrap();
    st
}

fn cleanup(st: &AppState) {
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn after_change_only_the_new_password_opens_the_vault() {
    let st = state("abre");
    st.mutate(|d| d.tasks.push(Default::default())).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    assert!(matches!(st.unlock("senha-velha-forte"), Err(AppError::WrongPassword)));
    st.unlock("senha-nova-forte").unwrap();
    assert_eq!(st.read(|d| d.tasks.len()).unwrap(), 1, "task lost during the change");
    cleanup(&st);
}

#[test]
fn wrong_current_password_touches_nothing() {
    let st = state("errada");
    let before = std::fs::read(store::vault_path(&st.dir)).unwrap();
    let err = st.change_password("chute", "senha-nova-forte").unwrap_err();
    assert!(err.to_string().contains("senha atual"), "{err}");
    assert_eq!(std::fs::read(store::vault_path(&st.dir)).unwrap(), before);
    st.lock();
    st.unlock("senha-velha-forte").unwrap();
    cleanup(&st);
}

#[test]
fn short_or_identical_new_password_is_rejected() {
    let st = state("curta");
    assert!(st.change_password("senha-velha-forte", "abc").is_err());
    assert!(st.change_password("senha-velha-forte", "senha-velha-forte").is_err());
    st.lock();
    st.unlock("senha-velha-forte").unwrap();
    cleanup(&st);
}

#[test]
fn locked_vault_does_not_change_password() {
    let st = state("trancado");
    st.lock();
    assert!(matches!(st.change_password("senha-velha-forte", "senha-nova-forte"), Err(AppError::Locked)));
    cleanup(&st);
}

#[test]
fn google_account_and_clipboard_stay_readable() {
    let st = state("extras");
    st.save_drive_config(&DriveConfig { email: "voce@exemplo.com".into(), ..Default::default() }).unwrap();
    let mut hist = ClipHistory::default();
    hist.push("copiado", "c1".into());
    st.clip_save(&hist).unwrap();

    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert_eq!(st.drive_config().unwrap().email, "voce@exemplo.com");
    assert_eq!(st.clip_load().unwrap().items.len(), 1, "clipboard history was lost");
    cleanup(&st);
}

#[test]
fn the_activity_log_stays_readable_and_an_unreadable_one_is_discarded() {
    use crate::activity::{Log, ACTIVITY_AAD};
    let st = state("atividade");
    let mut log = Log::default();
    log.record(Some("Code"), 1000);
    st.save_sealed(&store::activity_path(&st.dir), ACTIVITY_AAD, &log).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    let back: Log = st.sealed(&store::activity_path(&st.dir), ACTIVITY_AAD).unwrap().unwrap();
    assert_eq!(back, log, "activity log was lost");

    std::fs::write(store::activity_path(&st.dir), b"{\"lixo\":1}").unwrap();
    st.change_password("senha-nova-forte", "senha-outra-forte").unwrap();
    assert!(!store::activity_path(&st.dir).exists());
    cleanup(&st);
}

#[test]
fn the_endpoint_list_stays_readable_after_a_password_change() {
    use crate::health::{Endpoint, Target, AAD};
    let st = state("saude");
    let list = vec![Endpoint {
        id: "e1".into(),
        name: "API".into(),
        target: Target::Tcp { host: "db.interno".into(), port: 5432 },
        every_secs: 60,
        limit_ms: 500,
        alert_down: true,
        alert_slow: false,
        alert_cert: false,
    }];
    st.save_sealed(&store::health_path(&st.dir), AAD, &list).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    let back: Vec<Endpoint> = st.sealed(&store::health_path(&st.dir), AAD).unwrap().unwrap();
    assert_eq!(back, list, "endpoints were lost");
    cleanup(&st);
}

#[test]
fn the_traffic_key_and_trips_stay_readable_after_a_password_change() {
    use crate::traffic::{Spot, Trip};
    let st = state("transito");
    let spot = Spot { name: "Rua Fictícia, 100".into(), detail: "Aurora".into(), lat: -20.5, lon: -47.4 };
    let mut cfg = st.traffic_config().unwrap();
    cfg.api_key = "chaveficticia0123456789abcdefABCD".into();
    cfg.origin = Some(spot.clone());
    cfg.trips.push(Trip { id: "t1".into(), name: "Trabalho".into(), icon: "work".into(), to: spot });
    st.save_traffic(&cfg).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    let back = st.traffic_config().unwrap();
    assert_eq!(back.api_key, cfg.api_key, "the TomTom key was lost to the password change");
    assert_eq!(back.trips, cfg.trips);
    cleanup(&st);
}

#[test]
fn what_the_user_read_and_muted_stays_readable_after_a_password_change() {
    use crate::mentions::state::{self, Saved};
    let st = state("mencoes");
    state::update(&st, |s| {
        s.mark(&["gitlab:5".to_string()], true, 1);
        s.mute_thread("https://github.com/o/r/pull/1", "Corrige o parser", true);
        s.mute_author("Marina", true);
    })
    .unwrap();
    let before: Saved = state::load(&st).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert_eq!(state::load(&st).unwrap(), before, "the mute list was lost to the password change");
    cleanup(&st);
}

#[test]
fn local_backups_import_with_the_new_password() {
    let st = state("backup");
    crate::backup::daily(&st.dir, "2026-09-01").unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    let copy = backups_dir(&st.dir).join(format!("2026-09-01.{EXTENSION}"));
    crate::backup::import(&st, &copy).expect("old backup stayed stuck on the old password");
    cleanup(&st);
}

#[test]
fn unreadable_clipboard_is_discarded_without_blocking_the_change() {
    let st = state("clip-ruim");
    std::fs::write(store::clip_path(&st.dir), b"{\"lixo\":1}").unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    assert!(!store::clip_path(&st.dir).exists());
    cleanup(&st);
}

#[test]
fn enabled_biometric_is_disabled_on_change_and_the_return_value_says_so() {
    let st = state("bio");
    std::fs::write(crate::biometric::path(&st.dir), b"{}").unwrap();
    assert!(st.change_password("senha-velha-forte", "senha-nova-forte").unwrap().biometric_disabled);
    assert!(!crate::biometric::enabled(&st.dir), "biometric stayed enabled with the old password");
    assert!(!st.change_password("senha-nova-forte", "senha-outra-forte").unwrap().biometric_disabled);
    cleanup(&st);
}

#[test]
fn wrong_password_does_not_disable_biometric() {
    let st = state("bio-errada");
    std::fs::write(crate::biometric::path(&st.dir), b"{}").unwrap();
    assert!(st.change_password("chute", "senha-nova-forte").is_err());
    assert!(crate::biometric::enabled(&st.dir));
    cleanup(&st);
}

#[test]
fn a_change_cut_short_before_the_vault_write_keeps_everything_on_the_old_password() {
    let st = state("interrompida");
    st.save_drive_config(&DriveConfig { email: "voce@exemplo.com".into(), ..Default::default() }).unwrap();
    let mut hist = ClipHistory::default();
    hist.push("copiado", "c1".into());
    st.clip_save(&hist).unwrap();
    // A directory where the vault's temp file goes: the vault write fails after the others, like a crash there.
    let blocker = st.dir.join("vault.json.tmp");
    std::fs::create_dir_all(&blocker).unwrap();
    assert!(st.change_password("senha-velha-forte", "senha-nova-forte").is_err());
    std::fs::remove_dir_all(&blocker).unwrap();

    st.lock();
    st.unlock("senha-velha-forte").unwrap();
    assert_eq!(st.drive_config().unwrap().email, "voce@exemplo.com", "Google account sealed with a key nobody has");
    assert_eq!(st.clip_load().unwrap().items.len(), 1, "clipboard sealed with a key nobody has");
    cleanup(&st);
}

#[test]
fn a_change_cut_short_after_the_vault_write_finishes_on_the_next_unlock() {
    let st = state("retomada");
    st.save_drive_config(&DriveConfig { email: "voce@exemplo.com".into(), ..Default::default() }).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    // Rewind to the moment between the vault write and the swap: staged file present, old one still in place.
    let drive = store::drive_path(&st.dir);
    std::fs::copy(&drive, staged(&drive)).unwrap();
    std::fs::write(&drive, b"{\"lixo\":1}").unwrap();

    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert_eq!(st.drive_config().unwrap().email, "voce@exemplo.com");
    assert!(!staged(&drive).exists());
    cleanup(&st);
}
#[test]
fn a_leftover_that_cannot_be_settled_does_not_block_the_next_unlock() {
    let st = state("pendente");
    st.mutate(|d| d.tasks.push(Default::default())).unwrap();
    // A stale staged copy that can't be removed: the vault is already sealed with the new password by then.
    let stuck = staged(&store::drive_path(&st.dir));
    std::fs::create_dir_all(&stuck).unwrap();
    let changed =
        st.change_password("senha-velha-forte", "senha-nova-forte").expect("the new password is already in effect");
    assert!(changed.pending, "the user must hear that a file is still waiting");
    st.lock();
    st.unlock("senha-nova-forte").expect("a stuck leftover must not reject the correct new password");
    assert_eq!(st.read(|d| d.tasks.len()).unwrap(), 1, "the vault opened but lost its data");
    assert!(stuck.exists(), "the leftover is still there for a later retry");
    std::fs::remove_dir_all(&stuck).unwrap();
    cleanup(&st);
}

#[test]
fn a_staged_copy_whose_swap_fails_is_reported_and_retried_on_a_later_unlock() {
    let st = state("troca");
    st.save_drive_config(&DriveConfig { email: "voce@exemplo.com".into(), ..Default::default() }).unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    let drive = store::drive_path(&st.dir);
    let sealed_new = std::fs::read(&drive).unwrap();
    // A valid staged copy that can't replace its target yet (non-empty directory stands in for an OS file lock).
    std::fs::remove_file(&drive).unwrap();
    std::fs::create_dir_all(&drive).unwrap();
    std::fs::write(drive.join("lock"), b"x").unwrap();
    std::fs::write(staged(&drive), &sealed_new).unwrap();

    st.lock();
    st.unlock("senha-nova-forte").expect("a failed swap must not reject the new password");
    assert!(staged(&drive).exists(), "a valid staged copy is kept for the next unlock");

    std::fs::remove_dir_all(&drive).unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert!(!staged(&drive).exists(), "the next unlock swaps the staged copy");
    assert_eq!(st.drive_config().unwrap().email, "voce@exemplo.com");
    cleanup(&st);
}

#[test]
fn note_images_open_with_the_new_password() {
    let st = state("imagens");
    let id = st.note_image_save(b"GIF89a-imagem").unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    assert!(!staged(&crate::note_images::image_path(&st.dir, &id).unwrap()).exists());
    st.lock();
    st.unlock("senha-nova-forte").unwrap();
    assert!(st.note_image_data_url(&id).unwrap().starts_with("data:image/gif;base64,"), "image stuck on the old key");
    cleanup(&st);
}

#[test]
fn a_password_change_keeps_the_vaults_kdf_params() {
    let st = state("kdf");
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    let blob: SealedBlob = store::read_json(&store::vault_path(&st.dir)).unwrap().unwrap();
    assert_eq!((blob.kdf.m_kib, blob.kdf.t, blob.kdf.p), (19 * 1024, 2, 1));
    cleanup(&st);
}

#[test]
fn mcp_tokens_survive_a_master_password_change() {
    let st = state("mcp");
    let mcp = crate::mcp::McpState::load(&st.dir);
    let token = mcp.ensure_token(&st).unwrap();
    let agent = mcp.add_agent(&st, "Claude Code", true).unwrap();
    let agent_token = mcp.agent_token(&st, &agent).unwrap();
    let before = mcp.snapshot().1;

    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    st.lock();
    st.unlock("senha-nova-forte").unwrap();

    assert_eq!(mcp.ensure_token(&st).unwrap(), token, "the shared MCP token was revoked");
    assert_eq!(mcp.agent_token(&st, &agent).unwrap(), agent_token, "the agent MCP token was revoked");
    assert_eq!(mcp.snapshot().1, before, "the token hashes in mcp.json changed");
    let sealed_token: String = st.sealed(&crate::mcp::token_path(&st.dir), crate::mcp::TOKEN_AAD).unwrap().unwrap();
    let sealed_agents: std::collections::HashMap<String, String> =
        st.sealed(&crate::mcp::agents_path(&st.dir), crate::mcp::AGENTS_AAD).unwrap().unwrap();
    assert_eq!(sealed_token, token);
    assert_eq!(sealed_agents.get(&agent).map(String::as_str), Some(agent_token.as_str()));
    let reloaded = crate::mcp::McpState::load(&st.dir);
    assert_eq!(reloaded.ensure_token(&st).unwrap(), token);
    assert_eq!(reloaded.agent_token(&st, &agent).unwrap(), agent_token);
    for path in [crate::mcp::token_path(&st.dir), crate::mcp::agents_path(&st.dir)] {
        assert!(!staged(&path).exists(), "staged copy left behind for {}", path.display());
    }
    cleanup(&st);
}

#[test]
fn unreadable_mcp_files_are_discarded_without_blocking_the_change() {
    let st = state("mcp-ruim");
    std::fs::write(crate::mcp::token_path(&st.dir), b"{\"lixo\":1}").unwrap();
    std::fs::write(crate::mcp::agents_path(&st.dir), b"{\"lixo\":1}").unwrap();
    st.change_password("senha-velha-forte", "senha-nova-forte").unwrap();
    assert!(!crate::mcp::token_path(&st.dir).exists());
    assert!(!crate::mcp::agents_path(&st.dir).exists());
    cleanup(&st);
}
