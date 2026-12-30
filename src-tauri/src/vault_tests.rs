use super::*;
use std::sync::Arc;

fn state(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-vault-{name}-{}-{}", std::process::id(), now_ms()));
    let _ = std::fs::remove_dir_all(&dir);
    AppState::new(dir)
}

#[test]
fn short_password_does_not_create_vault() {
    let st = state("curta");
    assert!(st.create("abc").is_err(), "accepted a password below the floor");
    assert!(!st.vault_exists());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn password_above_ceiling_does_not_create_vault() {
    let st = state("longa");
    assert!(st.create(&"a".repeat(MAX_PASSWORD_LEN + 1)).is_err(), "accepted a password above the ceiling");
    assert!(!st.vault_exists());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn password_at_exact_ceiling_is_accepted() {
    let st = state("teto");
    st.create(&"a".repeat(MAX_PASSWORD_LEN)).unwrap();
    assert!(st.is_unlocked());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn password_at_exact_floor_is_accepted() {
    let st = state("piso");
    let password: String = "a".repeat(MIN_PASSWORD_LEN);
    st.create(&password).unwrap();
    assert!(st.is_unlocked());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn floor_counts_chars_not_bytes() {
    let st = state("unicode");
    // 4 chars, 16 bytes in UTF-8: must pass.
    assert!(st.create("🔐🔐🔐🔐").is_ok());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn created_vault_unlocks_with_same_password_and_rejects_another() {
    let st = state("abre");
    st.create("senha-mestra").unwrap();
    st.lock();
    assert!(matches!(st.unlock("outra-senha"), Err(AppError::WrongPassword)));
    st.unlock("senha-mestra").unwrap();
    assert!(st.is_unlocked());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn auto_lock_fires_once_past_the_limit() {
    let st = state("idle");
    st.create("senha-mestra").unwrap();
    assert!(!st.lock_if_idle(60_000), "locked a just-used vault");
    *st.last_active.lock().unwrap() = now_ms() - 61_000;
    assert!(st.lock_if_idle(60_000), "did not lock past the limit");
    assert!(!st.is_unlocked());
    assert!(!st.lock_if_idle(60_000), "reported the same lock twice");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn using_the_vault_postpones_auto_lock() {
    let st = state("adia");
    st.create("senha-mestra").unwrap();
    *st.last_active.lock().unwrap() = now_ms() - 61_000;
    st.read(|d| d.tasks.len()).unwrap();
    assert!(!st.lock_if_idle(60_000), "user read did not postpone the timer");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn reminder_watcher_does_not_postpone_auto_lock_nor_persist_without_change() {
    let st = state("em-fundo");
    st.create("senha-mestra").unwrap();
    let before = std::fs::metadata(store::vault_path(&st.dir)).unwrap().modified().unwrap();
    *st.last_active.lock().unwrap() = now_ms() - 61_000;
    std::thread::sleep(std::time::Duration::from_millis(20));
    st.in_background(|d| (d.tasks.len(), false)).unwrap();
    let after = std::fs::metadata(store::vault_path(&st.dir)).unwrap().modified().unwrap();
    assert_eq!(before, after, "rewrote the vault with nothing changed");
    assert!(st.lock_if_idle(60_000), "the background watcher held the vault open");
    assert!(matches!(st.in_background(|_| ((), true)), Err(AppError::Locked)));
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn background_clipboard_does_not_postpone_auto_lock() {
    let st = state("fundo");
    st.create("senha-mestra").unwrap();
    *st.last_active.lock().unwrap() = now_ms() - 61_000;
    // Background poll: reads and writes history without going through read/mutate.
    let history = st.clip_load().unwrap();
    st.clip_save(&history).unwrap();
    assert!(st.lock_if_idle(60_000), "the clipboard watcher held the vault open");
    let _ = std::fs::remove_dir_all(&st.dir);
}

/// Regression for ecff1f4: a `mutate` whose synced-folder export is slow must release the
/// session lock before running it, so a concurrent `read()` never waits on that export.
#[test]
fn mutate_releases_the_session_lock_before_the_slow_synced_folder_write() {
    let st = Arc::new(state("libera-lock"));
    st.create("senha-mestra").unwrap();
    let pasta = std::env::temp_dir().join(format!("canto-vault-sync-lenta-{}-{}", std::process::id(), now_ms()));
    let _ = std::fs::remove_dir_all(&pasta);
    std::fs::create_dir_all(&pasta).unwrap();
    crate::sync::set_folder(&st, pasta.clone()).unwrap();

    let _delay = test_hooks::slow_sync(200);
    let worker = {
        let st = st.clone();
        std::thread::spawn(move || st.mutate(|d| d.tasks.len()))
    };
    // Long enough for the worker to have finished persist() and entered the delayed sync.
    std::thread::sleep(std::time::Duration::from_millis(50));

    let started = std::time::Instant::now();
    st.read(|d| d.tasks.len()).unwrap();
    let elapsed = started.elapsed();
    worker.join().unwrap().unwrap();

    assert!(
        elapsed < std::time::Duration::from_millis(150),
        "read() waited {elapsed:?} for the session lock: the synced-folder export is still \
         holding it during the write (ecff1f4 regression)"
    );
    let _ = std::fs::remove_dir_all(&st.dir);
    let _ = std::fs::remove_dir_all(&pasta);
}

/// Regression for the backup import: the envelope has its own salt, so the key is derived again with Argon2id.
/// That must not run under the session lock, or every read/mutation waits for it.
#[test]
fn opening_a_backup_does_not_hold_the_session_lock_while_the_key_is_derived() {
    let st = Arc::new(state("abre-backup-lock"));
    st.create("senha-mestra").unwrap();
    let salt = store::new_salt();
    let key = VaultKey::derive("senha-mestra", &salt).unwrap();
    let plain = serde_json::to_vec(&VaultData::default()).unwrap();
    let blob = SealedBlob::seal(&key, &salt, &plain, VAULT_AAD, now_ms()).unwrap();

    let _delay = test_hooks::slow_derive(200);
    let worker = {
        let st = st.clone();
        std::thread::spawn(move || st.open_envelope(&blob).map(|d| d.tasks.len()))
    };
    // Long enough for the worker to be inside the derivation.
    std::thread::sleep(std::time::Duration::from_millis(50));

    let started = std::time::Instant::now();
    st.read(|d| d.tasks.len()).unwrap();
    let elapsed = started.elapsed();
    worker.join().unwrap().unwrap();

    println!("read() durante open_envelope: {elapsed:?} (derivacao de 200 ms)");
    assert!(
        elapsed < std::time::Duration::from_millis(100),
        "read() esperou {elapsed:?} pelo lock: a derivacao da chave do backup ainda o segura"
    );
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn failed_persist_leaves_memory_as_it_was_on_disk() {
    let st = state("persist-falha");
    st.create("senha-mestra").unwrap();
    // A directory where the temp file goes makes the atomic write fail.
    std::fs::create_dir_all(st.dir.join("vault.json.tmp")).unwrap();
    assert!(st.mutate(|d| d.deleted.insert("x".into(), 1)).is_err());
    assert!(st.read(|d| d.deleted.is_empty()).unwrap(), "unsaved change stayed in memory");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_mutation_that_changes_nothing_does_not_reseal_the_vault() {
    let st = state("nada-mudou");
    st.create("senha-mestra").unwrap();
    let path = store::vault_path(&st.dir);
    let before = std::fs::read(&path).unwrap();

    // Every seal uses a fresh nonce, so identical bytes prove the file was never rewritten.
    st.mutate(|_| ()).unwrap();
    st.mutate(|d| d.tasks.len()).unwrap();
    assert_eq!(std::fs::read(&path).unwrap(), before, "re-sealed the vault with nothing changed");

    st.mutate(|d| d.deleted.insert("tarefa".into(), 1)).unwrap();
    assert_ne!(std::fs::read(&path).unwrap(), before, "did not persist a real change");
    assert!(st.read(|d| d.deleted.contains_key("tarefa")).unwrap());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn locking_drops_the_pending_alert_payload() {
    let st = state("aviso-trancado");
    st.create("senha-mestra").unwrap();
    *st.alert.lock().unwrap() =
        Some(crate::calendar::AgendaItem { id: "evt-arch".into(), title: "Revisão".into(), ..Default::default() });
    st.lock();
    assert!(st.alert.lock().unwrap().is_none(), "the alert payload must not survive the lock");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn manual_lock_reports_the_transition_once() {
    let st = state("tranca-bandeja");
    st.create("senha-mestra").unwrap();
    assert!(st.lock_now());
    assert!(!st.is_unlocked());
    assert!(!st.lock_now(), "a second lock must not notify the UI again");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn the_fourth_wrong_password_in_a_row_pauses_attempts_without_deriving() {
    let st = state("espera");
    st.create("senha-correta").unwrap();
    st.lock();
    for i in 0..3 {
        assert!(matches!(st.unlock_attempt("errada", "password", 1_000 + i), Err(AppError::WrongPassword)));
    }
    assert!(matches!(st.unlock_attempt("errada", "password", 1_100), Err(AppError::WrongPassword)));
    // Even the right password is refused during the pause, which proves nothing was derived or opened.
    match st.unlock_attempt("senha-correta", "password", 1_200) {
        Err(AppError::Config(m)) => assert_eq!(m, "aguarde 1 s para tentar de novo"),
        other => panic!("{other:?}"),
    }
    assert!(!st.is_unlocked());
    st.unlock_attempt("senha-correta", "password", 5_000).unwrap();
    assert!(st.is_unlocked());
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_successful_unlock_resets_the_count_and_failures_are_logged() {
    let st = state("zera");
    st.create("senha-correta").unwrap();
    st.lock();
    for i in 0..3 {
        let _ = st.unlock_attempt("errada", "password", i);
    }
    assert_eq!(crate::unlock::log::failed_since_last_success(&st.dir), 3);
    st.unlock_attempt("senha-correta", "password", 10).unwrap();
    assert_eq!(crate::unlock::log::failed_since_last_success(&st.dir), 0);
    st.lock();
    let _ = st.unlock_attempt("errada", "password", 20);
    assert_eq!(st.throttle.lock_safe().remaining_secs(20), 0, "the count restarted after the success");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_timer_flush_persists_exact_seconds_and_rolls_back_on_a_failed_write() {
    let st = state("foco-exato");
    st.create("senha-mestra").unwrap();
    let task = crate::model::Task {
        id: "t1".into(),
        title: "foco".into(),
        day: "2026-09-01".into(),
        created_at: 1,
        updated_at: 1,
        ..Default::default()
    };
    st.mutate(|d| d.tasks.push(task)).unwrap();
    assert!(st.add_task_time("t1", 90).unwrap());
    assert_eq!(st.read(|d| d.tasks[0].tracked_secs).unwrap(), 90);
    let snapshot = st.read(|d| d.tasks[0].tracked_secs).unwrap();

    std::fs::create_dir_all(st.dir.join("vault.json.tmp")).unwrap();
    assert!(st.add_task_time("t1", 30).is_err());
    assert_eq!(st.read(|d| d.tasks[0].tracked_secs).unwrap(), snapshot, "failed write kept unsaved seconds");
    std::fs::remove_dir_all(st.dir.join("vault.json.tmp")).unwrap();

    assert!(st.add_task_time("t1", 30).unwrap());
    st.lock();
    st.unlock("senha-mestra").unwrap();
    assert_eq!(st.read(|d| d.tasks[0].tracked_secs).unwrap(), 120, "the exact elapsed time was persisted");
    assert!(!st.add_task_time("gone", 10).unwrap(), "a deleted task is a no-op");
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[cfg(unix)]
#[test]
fn unlocking_makes_a_loose_vault_file_owner_only() {
    use std::os::unix::fs::PermissionsExt;
    let st = state("perms");
    st.create("senha-mestra").unwrap();
    st.lock();
    let vault = store::vault_path(&st.dir);
    std::fs::set_permissions(&vault, std::fs::Permissions::from_mode(0o644)).unwrap();
    std::fs::set_permissions(&st.dir, std::fs::Permissions::from_mode(0o755)).unwrap();
    st.unlock("senha-mestra").unwrap();
    assert_eq!(std::fs::metadata(&vault).unwrap().permissions().mode() & 0o777, 0o600);
    assert_eq!(std::fs::metadata(&st.dir).unwrap().permissions().mode() & 0o777, 0o700);
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn peek_reads_without_touching_idle_clock() {
    let st = state("peek");
    st.create("senha-mestra").unwrap();
    st.mutate(|d| d.tasks.push(crate::model::Task { id: "t1".into(), title: "Ler".into(), ..Default::default() }))
        .unwrap();
    let before = st.idle_ms();
    std::thread::sleep(std::time::Duration::from_millis(25));
    assert_eq!(st.peek(|d| d.tasks.len()).unwrap(), 1);
    assert!(st.idle_ms() >= before + 20, "peek must not reset auto-lock");
    st.lock();
    assert!(matches!(st.peek(|d| d.tasks.len()), Err(AppError::Locked)));
    let _ = std::fs::remove_dir_all(&st.dir);
}
