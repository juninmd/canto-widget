//! Interface choices mirrored to disk: the webview's own storage can come back empty after an update.
use crate::resilient::LockExt;
use std::collections::BTreeMap;
use std::path::Path;
use std::sync::Mutex;

use tauri::{AppHandle, Manager};

use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::store;
use crate::vault::AppState;

/// Only the webview's own `canto.*` choices (theme, language, tabs...), bounded so the plain file can't pile up.
const PREFIX: &str = "canto.";
const MAX_KEY: usize = 128;
const MAX_VALUE: usize = 16 * 1024;
const MAX_KEYS: usize = 200;

fn known(key: &str) -> bool {
    key.starts_with(PREFIX) && key.len() <= MAX_KEY
}

type Prefs = BTreeMap<String, String>;

#[derive(Default)]
pub struct PrefsLock(Mutex<()>);

fn path(dir: &Path) -> std::path::PathBuf {
    dir.join("preferencias.json")
}

/// A corrupt file reads as empty: the webview's copy, if any, repopulates it.
fn load(dir: &Path) -> Prefs {
    store::read_json(&path(dir)).ok().flatten().unwrap_or_default()
}

pub fn accept(key: &str, value: &str) -> Result<()> {
    if known(key) && value.len() <= MAX_VALUE {
        return Ok(());
    }
    Err(AppError::Config(tr("preferência inválida", "invalid preference").into()))
}

#[cfg(test)]
static WRITES: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);

fn persist(dir: &Path, prefs: &Prefs) -> Result<()> {
    #[cfg(test)]
    WRITES.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
    store::write_json_atomic(&path(dir), prefs)
}

/// Validates the whole batch first so one bad entry never leaves the others half-written.
pub fn set_many(dir: &Path, entries: &BTreeMap<String, String>) -> Result<()> {
    for (key, value) in entries {
        accept(key, value)?;
    }
    let mut prefs = load(dir);
    let mut changed = false;
    for (key, value) in entries {
        if prefs.get(key) == Some(value) {
            continue;
        }
        if !prefs.contains_key(key) && prefs.len() >= MAX_KEYS {
            return Err(AppError::Config(tr("preferências demais", "too many preferences").into()));
        }
        prefs.insert(key.clone(), value.clone());
        changed = true;
    }
    if changed {
        persist(dir, &prefs)?;
    }
    Ok(())
}

fn set(dir: &Path, key: &str, value: &str) -> Result<()> {
    let mut entries = BTreeMap::new();
    entries.insert(key.to_string(), value.to_string());
    set_many(dir, &entries)
}

#[tauri::command(async)]
pub async fn prefs_get(app: AppHandle) -> Result<Prefs> {
    crate::blocking::run(move || {
        let state = app.state::<AppState>();
        let lock = app.state::<PrefsLock>();
        let _guard = lock.0.lock_safe();
        Ok(load(&state.dir).into_iter().filter(|(k, _)| known(k)).collect())
    })
    .await
}

#[tauri::command(async)]
pub async fn prefs_set(app: AppHandle, key: String, value: String) -> Result<()> {
    crate::blocking::run(move || {
        let state = app.state::<AppState>();
        let lock = app.state::<PrefsLock>();
        let _guard = lock.0.lock_safe();
        set(&state.dir, &key, &value)
    })
    .await
}

/// Several `canto.*` choices written in one read-modify-write: the UI's debounced mirror sends one batch.
#[tauri::command(async)]
pub async fn prefs_set_many(app: AppHandle, entries: BTreeMap<String, String>) -> Result<()> {
    crate::blocking::run(move || {
        let state = app.state::<AppState>();
        let lock = app.state::<PrefsLock>();
        let _guard = lock.0.lock_safe();
        set_many(&state.dir, &entries)
    })
    .await
}

#[cfg(test)]
mod tests {
    use super::*;

    static TEST_LOCK: Mutex<()> = Mutex::new(());

    fn temp(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!("canto-prefs-{}-{name}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn a_saved_choice_survives_a_reload_and_other_keys_are_refused() {
        let _guard = TEST_LOCK.lock_safe();
        let dir = temp("reload");
        set(&dir, "canto.hiddenTabs", r#"["gitlab"]"#).unwrap();
        set(&dir, "canto.tabLayout", "vertical").unwrap();
        set(&dir, "canto.hiddenTabs", "[]").unwrap();
        let prefs = load(&dir);
        assert_eq!(prefs["canto.hiddenTabs"], "[]");
        assert_eq!(prefs["canto.tabLayout"], "vertical");
        set(&dir, "canto.skin", "noite").unwrap();
        assert_eq!(load(&dir)["canto.skin"], "noite");
        assert!(set(&dir, "token", "x").is_err());
        assert!(set(&dir, "canto.hiddenTabs", &"x".repeat(MAX_VALUE + 1)).is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn a_corrupt_file_reads_as_empty() {
        let _guard = TEST_LOCK.lock_safe();
        let dir = temp("corrupt");
        std::fs::write(path(&dir), "{oops").unwrap();
        assert!(load(&dir).is_empty());
        set(&dir, "canto.railPinned", "1").unwrap();
        assert_eq!(load(&dir)["canto.railPinned"], "1");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn a_batch_of_ten_writes_persists_once_and_is_all_or_nothing() {
        let _guard = TEST_LOCK.lock_safe();
        let dir = temp("batch");
        let before = WRITES.load(std::sync::atomic::Ordering::SeqCst);
        let entries: BTreeMap<String, String> =
            (0..10).map(|i| (format!("canto.key{i}"), format!("value{i}"))).collect();
        set_many(&dir, &entries).unwrap();
        assert_eq!(WRITES.load(std::sync::atomic::Ordering::SeqCst) - before, 1, "one fsync, not ten");
        assert_eq!(load(&dir).len(), 10);

        let mut bad = entries.clone();
        bad.insert("canto.key10".into(), "ok".into());
        bad.insert("not-a-pref".into(), "x".into());
        assert!(set_many(&dir, &bad).is_err());
        assert_eq!(WRITES.load(std::sync::atomic::Ordering::SeqCst) - before, 1, "a refused batch writes nothing");
        assert!(!load(&dir).contains_key("canto.key10"), "no partial write");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn an_unchanged_batch_does_not_touch_the_file_and_key_limit_is_checked() {
        let _guard = TEST_LOCK.lock_safe();
        let dir = temp("limit");
        set(&dir, "canto.skin", "padrao").unwrap();
        let before = WRITES.load(std::sync::atomic::Ordering::SeqCst);
        let mut same = BTreeMap::new();
        same.insert("canto.skin".into(), "padrao".into());
        set_many(&dir, &same).unwrap();
        assert_eq!(WRITES.load(std::sync::atomic::Ordering::SeqCst), before);
        let full: BTreeMap<String, String> =
            (0..MAX_KEYS - 1).map(|i| (format!("canto.fill{i}"), "1".into())).collect();
        set_many(&dir, &full).unwrap();
        let mut extra = BTreeMap::new();
        extra.insert("canto.extra".into(), "1".into());
        assert!(set_many(&dir, &extra).is_err());
        assert_eq!(load(&dir).len(), MAX_KEYS);
        let _ = std::fs::remove_dir_all(&dir);
    }
}
