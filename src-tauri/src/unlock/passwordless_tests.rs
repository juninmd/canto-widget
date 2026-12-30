use super::*;
use crate::model::now_ms;

const PASSWORD: &str = "senha-antiga-forte";

fn empty(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-passwordless-{name}-{}-{}", std::process::id(), now_ms()));
    let _ = std::fs::remove_dir_all(&dir);
    AppState::new(dir)
}

fn with_password(name: &str) -> AppState {
    let st = empty(name);
    st.create(PASSWORD).unwrap();
    st.mutate(|d| d.tasks.push(Default::default())).unwrap();
    st
}

/// The same folder in a process that has just started.
fn restarted(st: &AppState) -> AppState {
    AppState::new(st.dir.clone())
}

fn tasks(st: &AppState) -> usize {
    st.read(|d| d.tasks.len()).unwrap()
}

fn cleanup(st: &AppState) {
    let _ = std::fs::remove_dir_all(&st.dir);
}

#[test]
fn a_vault_created_without_a_password_opens_by_itself_after_a_restart() {
    let st = empty("create");
    create(&st).unwrap();
    st.mutate(|d| d.tasks.push(Default::default())).unwrap();
    let next = restarted(&st);
    open(&next).unwrap();
    assert!(active(&next));
    assert_eq!(tasks(&next), 1);
    cleanup(&st);
}

#[test]
fn a_vault_with_a_password_never_opens_by_itself() {
    let st = with_password("sealed");
    let next = restarted(&st);
    open(&next).unwrap();
    assert!(!next.is_unlocked());
    assert!(!active(&next));
    cleanup(&st);
}

#[test]
fn creating_never_touches_a_vault_that_exists() {
    let st = with_password("exists");
    assert!(matches!(create(&st), Err(AppError::AlreadyExists)));
    assert!(!path(&st.dir).exists());
    cleanup(&st);
}

#[test]
fn removing_the_password_keeps_the_data_and_opens_after_a_restart() {
    let st = with_password("remove");
    remove_password(&st, PASSWORD).unwrap();
    assert!(active(&st));
    let next = restarted(&st);
    open(&next).unwrap();
    assert_eq!(tasks(&next), 1);
    next.lock();
    assert!(matches!(next.unlock(PASSWORD), Err(AppError::WrongPassword)), "the old password must be gone");
    cleanup(&st);
}

#[test]
fn a_wrong_password_removes_nothing() {
    let st = with_password("wrong");
    assert!(remove_password(&st, "outra-senha").is_err());
    assert!(!path(&st.dir).exists());
    st.lock();
    st.unlock(PASSWORD).unwrap();
    cleanup(&st);
}

#[test]
fn removing_twice_keeps_the_secret_that_opens_the_vault() {
    let st = with_password("twice");
    remove_password(&st, PASSWORD).unwrap();
    assert!(remove_password(&st, PASSWORD).is_err());
    let next = restarted(&st);
    open(&next).unwrap();
    assert!(next.is_unlocked());
    cleanup(&st);
}

#[test]
fn setting_a_password_locks_the_vault_behind_it_again() {
    let st = empty("set");
    create(&st).unwrap();
    st.mutate(|d| d.tasks.push(Default::default())).unwrap();
    set_password(&st, PASSWORD).unwrap();
    assert!(!active(&st));
    assert!(!path(&st.dir).exists(), "the secret must not stay on disk");
    let next = restarted(&st);
    open(&next).unwrap();
    assert!(!next.is_unlocked());
    next.unlock(PASSWORD).unwrap();
    assert_eq!(tasks(&next), 1);
    cleanup(&st);
}

#[test]
fn a_vault_with_a_password_only_changes_it_with_the_current_one() {
    let st = with_password("change");
    assert!(set_password(&st, "senha-do-intruso").is_err());
    st.lock();
    st.unlock(PASSWORD).unwrap();
    cleanup(&st);
}

#[test]
fn a_crash_before_the_vault_was_resealed_leaves_the_password_in_charge() {
    let st = with_password("crash");
    write(&st.dir, &new_secret()).unwrap();
    let next = restarted(&st);
    open(&next).unwrap();
    assert!(!next.is_unlocked(), "the lock screen has to ask for the password");
    next.unlock(PASSWORD).unwrap();
    assert!(!active(&next));
    drop_leftover(&next);
    assert!(!path(&st.dir).exists());
    cleanup(&st);
}

#[test]
fn an_unreadable_secret_is_an_error_and_not_a_lock_screen() {
    let st = empty("corrupt");
    create(&st).unwrap();
    std::fs::write(path(&st.dir), "{").unwrap();
    assert!(open(&restarted(&st)).is_err(), "nobody has a password to type there");
    cleanup(&st);
}

#[test]
fn the_vault_only_leaves_the_machine_with_a_password() {
    let st = with_password("leave");
    refuse_leaving(&st).unwrap();
    remove_password(&st, PASSWORD).unwrap();
    assert!(refuse_leaving(&st).is_err());
    set_password(&st, PASSWORD).unwrap();
    refuse_leaving(&st).unwrap();
    cleanup(&st);
}

#[test]
fn a_synced_folder_blocks_the_removal() {
    let st = with_password("sync");
    let folder = st.dir.join("nuvem");
    std::fs::create_dir_all(&folder).unwrap();
    crate::sync::set_folder(&st, folder).unwrap();
    assert!(remove_password(&st, PASSWORD).is_err());
    assert!(!path(&st.dir).exists());
    cleanup(&st);
}

#[test]
fn without_a_password_the_idle_clock_is_off() {
    let st = with_password("idle");
    assert_eq!(crate::autolock::limit(&st), crate::autolock::DEFAULT_MINUTES);
    remove_password(&st, PASSWORD).unwrap();
    assert_eq!(crate::autolock::limit(&st), crate::autolock::NEVER);
    cleanup(&st);
}

#[test]
fn setting_a_password_wakes_the_idle_clock() {
    let st = empty("wake");
    create(&st).unwrap();
    let seen = crate::resilient::wake_revision();
    set_password(&st, PASSWORD).unwrap();
    assert_ne!(crate::resilient::wake_revision(), seen, "auto-lock would stay asleep until the next restart");
    cleanup(&st);
}

#[test]
fn creating_without_a_password_never_overwrites_the_shared_copy() {
    let old = with_password("shared");
    let folder = old.dir.join("nuvem");
    std::fs::create_dir_all(&folder).unwrap();
    crate::sync::set_folder(&old, folder.clone()).unwrap();
    let shared = || std::fs::read(folder.join("canto.canto")).unwrap();
    let before = shared();
    std::fs::remove_file(store::vault_path(&old.dir)).unwrap();
    create(&restarted(&old)).unwrap();
    assert_eq!(shared(), before);
    cleanup(&old);
}

#[test]
fn a_stuck_staged_copy_does_not_lock_a_passwordless_vault() {
    let st = with_password("stuck-next");
    let stuck = crate::password::staged(&store::drive_path(&st.dir));
    std::fs::create_dir_all(&stuck).unwrap();
    let changed = remove_password(&st, PASSWORD).expect("the password was removed");
    assert!(changed.pending, "the stuck copy must still be reported");
    let next = restarted(&st);
    open(&next).expect("a stuck leftover must not stop the vault from opening without a password");
    assert!(active(&next));
    assert_eq!(tasks(&next), 1);
    std::fs::remove_dir_all(&stuck).unwrap();
    cleanup(&st);
}

#[cfg(unix)]
#[test]
fn the_secret_is_readable_by_its_owner_only() {
    use std::os::unix::fs::PermissionsExt;
    let st = empty("mode");
    create(&st).unwrap();
    assert_eq!(std::fs::metadata(path(&st.dir)).unwrap().permissions().mode() & 0o777, 0o600);
    cleanup(&st);
}
