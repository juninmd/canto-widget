use super::*;
use crate::model::{now_ms, Task};

fn machine(name: &str, password: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-sync-{name}-{}-{}", std::process::id(), now_ms()));
    let _ = std::fs::remove_dir_all(&dir);
    let st = AppState::new(dir);
    st.create(password).unwrap();
    st
}

fn with_task(st: &AppState, id: &str) {
    st.mutate(|d| {
        d.tasks.push(Task {
            id: id.into(),
            title: "regar planta".into(),
            day: "2026-09-14".into(),
            updated_at: now_ms(),
            ..Default::default()
        })
    })
    .unwrap();
}

fn folder_dir(name: &str) -> PathBuf {
    let d = std::env::temp_dir().join(format!("canto-sync-pasta-{name}-{}", now_ms()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

#[test]
fn without_a_folder_nothing_happens() {
    let st = machine("sem-pasta", "1234-senha-forte");
    export_now(&st).unwrap();
    assert_eq!(poll_and_merge(&st).unwrap(), None);
}

#[test]
fn every_save_exports_to_the_folder_once_configured() {
    let st = machine("auto-exporta", "1234-senha-forte");
    let pasta = folder_dir("auto-exporta");
    set_folder(&st, pasta.clone()).unwrap();
    assert!(pasta.join("canto.canto").exists(), "set_folder should seed the file right away");

    with_task(&st, "t1");
    let bytes_first = std::fs::read(pasta.join("canto.canto")).unwrap();
    with_task(&st, "t2");
    let bytes_second = std::fs::read(pasta.join("canto.canto")).unwrap();
    assert_ne!(bytes_first, bytes_second, "the second task's save never reached the synced folder");
}

#[test]
fn a_change_from_another_machine_merges_in_on_poll() {
    let pasta = folder_dir("compartilhada");
    let a = machine("origem-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    with_task(&a, "da-a");

    let b = machine("origem-b", "1234-senha-forte");
    set_folder(&b, pasta).unwrap();

    assert!(b.read(|d| d.tasks.iter().any(|t| t.id == "da-a")).unwrap(), "b did not pick up a's task on set_folder");
}

#[test]
fn polling_twice_in_a_row_without_a_new_change_merges_only_once() {
    let pasta = folder_dir("sem-novidade");
    let a = machine("parado-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    let b = machine("parado-b", "1234-senha-forte");
    set_folder(&b, pasta).unwrap();
    with_task(&a, "t1");

    assert!(poll_and_merge(&b).unwrap().is_some(), "first poll should see a's new task");
    assert_eq!(poll_and_merge(&b).unwrap(), None, "nothing changed since: should be a no-op");
}

#[test]
fn a_locked_vault_never_reads_or_merges_the_folder() {
    let pasta = folder_dir("trancada");
    let st = machine("trancada-a", "1234-senha-forte");
    set_folder(&st, pasta).unwrap();
    st.lock();
    assert_eq!(poll_and_merge(&st).unwrap(), None);
}

/// Regression for b2ee9f4: two `mutate` calls racing on the same synced folder must not
/// drop each other's write, nor leave `ultimo_hash` pointing at anything but what's actually
/// on disk (a lost update there would make the next poll think there's nothing new to merge).
#[test]
fn concurrent_mutates_do_not_drop_a_write_or_corrupt_the_synced_hash() {
    let pasta = folder_dir("concorrente");
    let st = std::sync::Arc::new(machine("concorrente", "1234-senha-forte"));
    set_folder(&st, pasta.clone()).unwrap();

    let a = {
        let st = st.clone();
        std::thread::spawn(move || with_task(&st, "t-a"))
    };
    let b = {
        let st = st.clone();
        std::thread::spawn(move || with_task(&st, "t-b"))
    };
    a.join().unwrap();
    b.join().unwrap();

    let ids: Vec<String> = st.read(|d| d.tasks.iter().map(|t| t.id.clone()).collect()).unwrap();
    assert!(ids.contains(&"t-a".to_string()), "t-a was dropped by a concurrent mutate");
    assert!(ids.contains(&"t-b".to_string()), "t-b was dropped by a concurrent mutate");

    let bytes = std::fs::read(pasta.join("canto.canto")).unwrap();
    let recorded = load(&st.dir).ultimo_hash;
    assert_eq!(recorded, Some(hash(&bytes)), "ultimo_hash lost a concurrent export's update (b2ee9f4 regression)");
}

#[test]
fn clearing_the_folder_stops_future_exports() {
    let st = machine("limpa", "1234-senha-forte");
    let pasta = folder_dir("limpa");
    set_folder(&st, pasta.clone()).unwrap();
    clear_folder(&st.dir).unwrap();
    assert_eq!(folder(&st.dir), None);

    with_task(&st, "t1");
    // set_folder already wrote once; nothing new should land after clearing.
    let count = std::fs::read_dir(&pasta).unwrap().count();
    assert_eq!(count, 1);
}

#[test]
fn fifteen_remote_merges_in_a_row_keep_the_earlier_daily_copies() {
    let pasta = folder_dir("quinze");
    let a = machine("quinze-a", "1234-senha-forte");
    let b = machine("quinze-b", "1234-senha-forte");
    for d in 1..=3 {
        backup::daily(&b.dir, &format!("2026-10-{d:02}")).unwrap();
    }
    set_folder(&a, pasta.clone()).unwrap();
    set_folder(&b, pasta.clone()).unwrap();
    for i in 0..15 {
        with_task(&a, &format!("remota-{i}"));
        poll_and_merge(&b).unwrap();
    }
    let dailies = backup::list(&b.dir).iter().filter(|c| c.kind == "daily").count();
    assert!(dailies >= 3, "the daily copies were pushed out by sync imports: {dailies}");
}

#[test]
fn an_oversized_synced_file_is_refused_without_being_read_whole() {
    let pasta = folder_dir("grande");
    let st = machine("grande", "1234-senha-forte");
    set_folder(&st, pasta.clone()).unwrap();
    let file = std::fs::File::create(pasta.join("canto.canto")).unwrap();
    file.set_len(backup::MAX_BYTES + 1024 * 1024).unwrap();
    // A sparse file: reading it whole would allocate 33 MiB, so the cap (checked on the handle) must answer first.
    assert_eq!(poll_and_merge(&st).unwrap(), None);
}

#[test]
fn the_exported_hash_is_of_the_bytes_written_even_if_the_file_is_swapped_after() {
    let pasta = folder_dir("troca");
    let a = machine("troca-a", "1234-senha-forte");
    let b = machine("troca-b", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    with_task(&a, "minha");
    let mine = std::fs::read(pasta.join("canto.canto")).unwrap();
    assert_eq!(load(&a.dir).ultimo_hash.as_deref(), Some(hash(&mine).as_str()));
    // The other machine's version lands right after our export: it must read as a change, not as "our own export".
    set_folder(&b, pasta.clone()).unwrap();
    with_task(&b, "dela");
    assert_ne!(load(&a.dir).ultimo_hash, load(&b.dir).ultimo_hash);
    let merged = poll_and_merge(&a).unwrap();
    assert_eq!(merged.map(|s| s.tasks), Some(2));
}

#[test]
fn exporting_to_a_deleted_folder_records_the_error_and_keeps_saving() {
    let st = machine("pasta-apagada", "1234-senha-forte");
    let pasta = folder_dir("pasta-apagada");
    set_folder(&st, pasta.clone()).unwrap();
    assert!(st.sync.status().last_export_ok_at.is_some());
    // The export recreates a missing folder, so make it unusable instead: a plain file where the folder was.
    std::fs::remove_dir_all(&pasta).unwrap();
    std::fs::write(&pasta, b"x").unwrap();

    with_task(&st, "continua-salvando");
    let status = st.sync.status();
    assert!(status.last_export_error.is_some(), "the failed copy must show up in the status");
    assert!(status.consecutive_failures >= 1);
    assert!(st.read(|d| d.tasks.iter().any(|t| t.id == "continua-salvando")).unwrap());
}

#[test]
fn a_file_from_another_master_password_is_not_derived_twice() {
    let pasta = folder_dir("outra-senha");
    let a = machine("senha-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    let b = machine("senha-b", "9999-senha-forte");
    // b points at a folder holding a's file: the first poll fails, the second skips the derivation.
    store::write_json_atomic(&path(&b.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    assert!(poll_and_merge(&b).is_err());
    let derived = b.derives.load(std::sync::atomic::Ordering::SeqCst);
    assert!(b.sync.status().last_merge_error.is_some());
    assert_eq!(poll_and_merge(&b).unwrap(), None);
    assert_eq!(b.derives.load(std::sync::atomic::Ordering::SeqCst), derived, "same file, no new Argon2id run");
    b.sync.reset_backoff();
    assert!(poll_and_merge(&b).is_err(), "'sync now' tries the file again");
}

#[test]
fn a_failed_first_pull_does_not_leave_the_folder_configured() {
    let pasta = folder_dir("pull-falhou");
    let a = machine("pull-falhou-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    let remote = std::fs::read(pasta.join("canto.canto")).unwrap();

    let b = machine("pull-falhou-b", "9999-senha-forte");
    assert!(set_folder(&b, pasta.clone()).is_err(), "a foreign-password file must fail the first pull");
    assert_eq!(folder(&b.dir), None, "a failed pull left the folder set, so the next save would export over it");

    with_task(&b, "local");
    assert_eq!(
        std::fs::read(pasta.join("canto.canto")).unwrap(),
        remote,
        "b's save overwrote the unpulled remote file"
    );
}

#[test]
fn backoff_goes_5_15_30_60_and_resets_after_a_success() {
    let min = |f| poll_interval(f).as_secs() / 60;
    assert_eq!([0, 1, 2].map(min), [5, 5, 5]);
    assert_eq!([3, 4].map(min), [15, 15]);
    assert_eq!([5, 6].map(min), [30, 30]);
    assert_eq!([7, 50].map(min), [60, 60]);

    let t = SyncTracker::default();
    for _ in 0..4 {
        t.record(true, Some(&AppError::Io("x".into())));
    }
    assert_eq!(min(t.status().consecutive_failures), 15);
    t.record(true, None);
    assert_eq!(t.status().consecutive_failures, 0);
    assert_eq!(min(t.status().consecutive_failures), 5);
    assert!(t.status().last_export_error.is_none());
}

#[test]
fn background_sync_does_not_postpone_auto_lock_nor_rederive_unchanged_file() {
    let pasta = folder_dir("autolock-sync");
    let a = machine("auto-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    let b = machine("auto-b", "1234-senha-forte");
    set_folder(&b, pasta.clone()).unwrap();

    // Case 1: remote file has a new task -> merging in background must NOT reset auto-lock idle time.
    with_task(&a, "t-remote");
    b.backdate_active(120_000);
    assert!(poll_and_merge(&b).unwrap().is_some());
    assert!(b.idle_ms() >= 100_000, "background sync merge reset last_active and defeated auto-lock");

    // Case 2: another machine exports a different ciphertext with nothing new for b -> no touch, no repeat Argon2id.
    export_now(&a).unwrap();
    b.backdate_active(120_000);
    let _ = poll_and_merge(&b).unwrap();
    assert!(b.idle_ms() >= 100_000, "no-op background sync poll reset last_active");
    let derived_after_first = b.derives.load(std::sync::atomic::Ordering::SeqCst);
    assert_eq!(poll_and_merge(&b).unwrap(), None);
    assert_eq!(
        b.derives.load(std::sync::atomic::Ordering::SeqCst),
        derived_after_first,
        "unchanged remote file must not trigger Argon2id again on the next poll"
    );
    assert!(b.lock_if_idle(60_000), "vault must still auto-lock after background sync polls");
}

#[test]
fn a_password_change_reexports_the_synced_folder_and_clears_the_old_error() {
    let pasta = folder_dir("senha-nova");
    let other = machine("senha-outra", "9999-senha-forte");
    set_folder(&other, pasta.clone()).unwrap();
    let st = machine("senha-nova", "1234-senha-forte");
    with_task(&st, "t1");
    // Point at the folder without pulling: the first poll fails with the other machine's password.
    store::write_json_atomic(&path(&st.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    assert!(poll_and_merge(&st).is_err());
    assert!(st.sync.status().last_merge_error.is_some());

    st.change_password("1234-senha-forte", "nova-senha-forte").unwrap();

    let bytes = std::fs::read(pasta.join("canto.canto")).unwrap();
    let blob: crate::store::SealedBlob = serde_json::from_slice(&bytes).unwrap();
    let key = blob.derive_key("nova-senha-forte").unwrap();
    blob.open(&key, crate::store::VAULT_AAD).expect("synced folder stayed sealed with the old password");
    let status = st.sync.status();
    assert!(status.last_export_error.is_none());
    assert!(status.last_merge_error.is_none(), "{status:?}");
    assert_eq!(status.consecutive_failures, 0);
    assert_eq!(load(&st.dir).ultimo_hash.as_deref(), Some(hash(&bytes).as_str()));

    let peer = machine("senha-nova-par", "nova-senha-forte");
    set_folder(&peer, pasta).unwrap();
    assert!(
        peer.read(|d| d.tasks.iter().any(|t| t.id == "t1")).unwrap(),
        "a second machine on the new password could not pull the folder"
    );
}

fn with_titled_task(st: &AppState, id: &str, title: &str) {
    st.mutate(|d| {
        d.tasks.push(Task {
            id: id.into(),
            title: title.into(),
            day: "2026-09-14".into(),
            updated_at: now_ms(),
            ..Default::default()
        })
    })
    .unwrap();
}

fn task_titles(st: &AppState) -> Vec<String> {
    let mut titles = st.read(|d| d.tasks.iter().map(|t| t.title.clone()).collect::<Vec<_>>()).unwrap();
    titles.sort();
    titles
}

#[test]
fn saving_on_a_merges_the_other_machines_vault_before_overwriting_the_folder() {
    let pasta = folder_dir("mescla-antes");
    let a = machine("mescla-antes-a", "1234-senha-forte");
    set_folder(&a, pasta.clone()).unwrap();
    let b = machine("mescla-antes-b", "1234-senha-forte");
    set_folder(&b, pasta.clone()).unwrap();
    with_titled_task(&b, "b1", "Revisar contrato");
    assert!(
        !a.read(|d| d.tasks.iter().any(|t| t.title == "Revisar contrato")).unwrap(),
        "a must not have polled b's task yet"
    );

    with_titled_task(&a, "a1", "Enviar relatório");

    assert_eq!(task_titles(&a), ["Enviar relatório", "Revisar contrato"]);
    assert_eq!(poll_and_merge(&a).unwrap(), None, "the merged export must read as our own write");
    let peer = machine("mescla-antes-peer", "1234-senha-forte");
    set_folder(&peer, pasta).unwrap();
    assert_eq!(task_titles(&peer), ["Enviar relatório", "Revisar contrato"]);
}

#[test]
fn a_foreign_password_destination_refuses_export_and_keeps_the_remote_file() {
    let pasta = folder_dir("recusa-estrangeiro");
    let other = machine("recusa-outra", "9999-senha-forte");
    set_folder(&other, pasta.clone()).unwrap();
    with_titled_task(&other, "b1", "Revisar contrato");
    let remote = std::fs::read(pasta.join("canto.canto")).unwrap();

    let st = machine("recusa-minha", "1234-senha-forte");
    store::write_json_atomic(&path(&st.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    with_titled_task(&st, "a1", "Enviar relatório");

    assert_eq!(std::fs::read(pasta.join("canto.canto")).unwrap(), remote, "the remote file was overwritten");
    let status = st.sync.status();
    assert!(status.last_merge_error.is_some(), "{status:?}");
    assert!(status.consecutive_failures >= 1);
    assert_eq!(task_titles(&st), ["Enviar relatório"], "the local task must still be saved");

    let derived = st.derives.load(std::sync::atomic::Ordering::SeqCst);
    with_titled_task(&st, "a2", "Outra tarefa");
    assert_eq!(std::fs::read(pasta.join("canto.canto")).unwrap(), remote);
    assert_eq!(st.derives.load(std::sync::atomic::Ordering::SeqCst), derived, "failed bytes derived again");
    assert!(st.sync.status().consecutive_failures >= 2);
}

#[test]
fn an_oversized_destination_is_refused_without_overwriting_or_reading_whole() {
    let pasta = folder_dir("recusa-grande");
    let st = machine("recusa-grande", "1234-senha-forte");
    store::write_json_atomic(&path(&st.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    let file = std::fs::File::create(pasta.join("canto.canto")).unwrap();
    file.set_len(backup::MAX_BYTES + 1024 * 1024).unwrap();
    drop(file);
    with_titled_task(&st, "a1", "Enviar relatório");
    assert_eq!(
        std::fs::metadata(pasta.join("canto.canto")).unwrap().len(),
        backup::MAX_BYTES + 1024 * 1024,
        "the oversized remote file must stay untouched"
    );
    assert!(st.sync.status().last_merge_error.is_some());
}

#[test]
fn a_corrupt_destination_is_refused_preserved_and_retried_when_it_changes() {
    let pasta = folder_dir("recusa-corrompido");
    let st = machine("recusa-corrompido", "1234-senha-forte");
    store::write_json_atomic(&path(&st.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    std::fs::write(pasta.join("canto.canto"), b"{not-a-vault").unwrap();
    with_titled_task(&st, "a1", "Enviar relatório");
    assert_eq!(
        std::fs::read(pasta.join("canto.canto")).unwrap(),
        b"{not-a-vault",
        "a corrupt remote file must stay untouched"
    );
    assert!(st.sync.status().last_merge_error.is_some());
    let derived = st.derives.load(std::sync::atomic::Ordering::SeqCst);
    with_titled_task(&st, "a2", "Outra");
    assert_eq!(std::fs::read(pasta.join("canto.canto")).unwrap(), b"{not-a-vault");
    assert_eq!(st.derives.load(std::sync::atomic::Ordering::SeqCst), derived, "corrupt bytes derived again");

    // Once the folder file changes to a readable vault, the next save merges and writes again.
    let other = machine("recusa-corrompido-par", "1234-senha-forte");
    with_titled_task(&other, "b1", "Revisar contrato");
    let staged = std::env::temp_dir().join(format!("canto-corrupt-peers-{}.canto", std::process::id()));
    backup::export(&other.dir, &staged).unwrap();
    std::fs::copy(&staged, pasta.join("canto.canto")).unwrap();
    let _ = std::fs::remove_file(&staged);
    with_titled_task(&st, "a3", "Depois");
    let titles = task_titles(&st);
    assert!(titles.contains(&"Revisar contrato".to_string()), "{titles:?}");
    assert!(titles.contains(&"Depois".to_string()), "{titles:?}");
    let saved = machine("recusa-corrompido-leitor", "1234-senha-forte");
    set_folder(&saved, pasta).unwrap();
    assert!(saved.read(|d| d.tasks.iter().any(|t| t.title == "Revisar contrato")).unwrap());
}

#[test]
fn a_password_change_replaces_a_refused_foreign_folder() {
    let pasta = folder_dir("senha-recusa");
    let other = machine("senha-recusa-outra", "9999-senha-forte");
    set_folder(&other, pasta.clone()).unwrap();
    with_titled_task(&other, "b1", "Revisar contrato");
    let foreign = std::fs::read(pasta.join("canto.canto")).unwrap();

    let st = machine("senha-recusa-minha", "1234-senha-forte");
    store::write_json_atomic(&path(&st.dir), &Prefs { pasta: Some(pasta.display().to_string()), ultimo_hash: None })
        .unwrap();
    with_titled_task(&st, "a1", "Enviar relatório");
    assert_eq!(std::fs::read(pasta.join("canto.canto")).unwrap(), foreign);
    assert!(st.sync.status().last_merge_error.is_some());

    st.change_password("1234-senha-forte", "nova-senha-forte").unwrap();
    let status = st.sync.status();
    assert!(status.last_export_error.is_none(), "{status:?}");
    assert!(status.last_merge_error.is_none(), "{status:?}");
    assert_eq!(status.consecutive_failures, 0);
    let peer = machine("senha-recusa-par", "nova-senha-forte");
    set_folder(&peer, pasta).unwrap();
    assert!(peer.read(|d| d.tasks.iter().any(|t| t.title == "Enviar relatório")).unwrap());
}
