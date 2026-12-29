//! Keeps one panic from taking a feature down for the rest of the session: locks that ignore poisoning and
//! background watchers that come back after a crash.
use std::panic::{catch_unwind, AssertUnwindSafe};
use std::sync::{Condvar, Mutex, MutexGuard};
use std::time::Duration;

/// Long enough that a watcher panicking on every tick does not spin a core.
const RESTART_DELAY: Duration = Duration::from_secs(5);

/// A wake-up revision shared by idle watchers: they sleep on the condvar until a state change (unlock, setting
/// written, window shown/hidden) bumps it, so a disabled/locked/hidden watcher costs no periodic wakeups.
pub struct Wake {
    revision: Mutex<u64>,
    changed: Condvar,
}

impl Default for Wake {
    fn default() -> Self {
        Self::new()
    }
}

impl Wake {
    pub const fn new() -> Self {
        Self { revision: Mutex::new(0), changed: Condvar::new() }
    }

    pub fn revision(&self) -> u64 {
        *self.revision.lock_safe()
    }

    pub fn notify(&self) {
        let mut rev = self.revision.lock_safe();
        *rev = rev.wrapping_add(1);
        self.changed.notify_all();
    }

    /// Blocks until the revision differs from `seen` or `timeout` expires (never blocks on `None` forever by accident:
    /// a spurious wake just returns the same revision and the caller reevaluates its predicate).
    pub fn wait_since(&self, seen: u64, timeout: Option<Duration>) -> u64 {
        let mut rev = self.revision.lock_safe();
        if *rev != seen {
            return *rev;
        }
        match timeout {
            Some(t) => {
                let (guard, _) = self.changed.wait_timeout(rev, t).unwrap_or_else(|e| e.into_inner());
                *guard
            }
            None => {
                rev = self.changed.wait(rev).unwrap_or_else(|e| e.into_inner());
                *rev
            }
        }
    }
}

static WAKE: Wake = Wake::new();

/// Any state a watcher cares about changed: wakes every wait, and each one re-checks its own gate.
pub fn wake_watchers() {
    WAKE.notify();
}

pub fn wake_revision() -> u64 {
    WAKE.revision()
}

pub fn wait_watchers(seen: u64, timeout: Option<Duration>) -> u64 {
    WAKE.wait_since(seen, timeout)
}

/// Metadata fingerprint of a file on disk, used by watchers to skip re-decrypting unchanged configs.
pub type FileStamp = Option<(Option<std::time::SystemTime>, u64)>;

pub fn file_stamp(path: &std::path::Path) -> FileStamp {
    std::fs::metadata(path).ok().map(|m| (m.modified().ok(), m.len()))
}

pub trait LockExt<T> {
    /// A panic while holding the lock poisons it; `lock().unwrap()` then panics in every later caller, turning one
    /// bad tick into a dead feature. The guarded data stays usable: each writer leaves it in a valid state.
    fn lock_safe(&self) -> MutexGuard<'_, T>;
}

impl<T> LockExt<T> for Mutex<T> {
    fn lock_safe(&self) -> MutexGuard<'_, T> {
        self.lock().unwrap_or_else(|e| e.into_inner())
    }
}

/// Runs `body` on its own named thread and starts it again after a panic, so an alert or watcher does not go
/// quiet until the app restarts. A body that returns normally ends the thread.
pub fn supervise<F>(name: &'static str, body: F)
where
    F: Fn() + Send + 'static,
{
    let spawned = std::thread::Builder::new().name(name.into()).spawn(move || run(name, &body, RESTART_DELAY));
    if let Err(e) = spawned {
        eprintln!("{name} nao iniciou: {e}");
    }
}

/// How many times `body` panicked before it returned.
fn run(name: &str, body: &dyn Fn(), delay: Duration) -> usize {
    let mut panics = 0;
    while catch_unwind(AssertUnwindSafe(body)).is_err() {
        panics += 1;
        eprintln!("{name} entrou em panico; reiniciando");
        std::thread::sleep(delay);
    }
    panics
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use std::sync::Arc;

    #[test]
    fn a_poisoned_lock_still_hands_out_its_data() {
        let shared = Arc::new(Mutex::new(vec![1]));
        let clone = shared.clone();
        let _ = std::thread::spawn(move || {
            let mut guard = clone.lock().unwrap();
            guard.push(2);
            panic!("tick quebrado");
        })
        .join();
        assert!(shared.is_poisoned());
        shared.lock_safe().push(3);
        assert_eq!(*shared.lock_safe(), vec![1, 2, 3]);
    }

    #[test]
    fn a_sleeping_watcher_stays_idle_until_notified() {
        let wake = Arc::new(Wake::new());
        let seen = wake.revision();
        let started = std::time::Instant::now();
        assert_eq!(wake.wait_since(seen, Some(Duration::from_millis(25))), seen);
        assert!(started.elapsed() >= Duration::from_millis(20), "must not spin before the timeout");

        let notifier = wake.clone();
        std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(25));
            notifier.notify();
        });
        let started = std::time::Instant::now();
        let next = wake.wait_since(seen, Some(Duration::from_secs(2)));
        assert_ne!(next, seen, "a notification must wake the sleeping watcher");
        assert!(started.elapsed() < Duration::from_millis(500));
        assert_eq!(wake.wait_since(next, Some(Duration::from_millis(1))), next);
    }

    #[test]
    fn a_watcher_comes_back_after_panicking() {
        let calls = AtomicUsize::new(0);
        let body = || {
            if calls.fetch_add(1, Ordering::SeqCst) < 2 {
                panic!("falha passageira");
            }
        };
        assert_eq!(run("teste", &body, Duration::ZERO), 2);
        assert_eq!(calls.load(Ordering::SeqCst), 3);
    }

    #[test]
    fn file_stamp_tracks_creation_and_content_change() {
        let dir = std::env::temp_dir().join(format!("canto-stamp-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        let path = dir.join("cfg.json");
        assert_eq!(file_stamp(&path), None);
        std::fs::write(&path, "{}").unwrap();
        let first = file_stamp(&path);
        assert!(first.is_some());
        std::fs::write(&path, r#"{"a":1}"#).unwrap();
        assert_ne!(file_stamp(&path), first);
        let _ = std::fs::remove_dir_all(&dir);
    }
}
