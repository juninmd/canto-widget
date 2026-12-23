use crate::resilient::LockExt;
use std::path::PathBuf;
use std::sync::Mutex;
use zeroize::Zeroizing;

use crate::capped::Capped;
use crate::crypto::VaultKey;
use crate::error::{AppError, Result};
use crate::model::{next_version, now_ms, VaultData};
use crate::store::{self, SealedBlob, VAULT_AAD};

/// Kept short deliberately so short passwords remain allowed while passphrases up to 128 characters fit.
pub const MIN_PASSWORD_LEN: usize = 4;
/// Upper bound for a *new* master password; unlocking never checks it, so vaults made earlier keep opening.
pub const MAX_PASSWORD_LEN: usize = 128;

/// Length rule for choosing a master password (create and change), counted in characters.
pub fn check_new_password(password: &str) -> Result<()> {
    let len = password.chars().count();
    if len < MIN_PASSWORD_LEN {
        return Err(AppError::Config(format!(
            "{} {MIN_PASSWORD_LEN} {}",
            crate::lang::tr("a senha mestra precisa de ao menos", "the master password needs at least"),
            crate::lang::tr("caracteres", "characters")
        )));
    }
    if len > MAX_PASSWORD_LEN {
        return Err(AppError::Config(format!(
            "{} {MAX_PASSWORD_LEN} {}",
            crate::lang::tr("a senha mestra pode ter no máximo", "the master password can be at most"),
            crate::lang::tr("caracteres", "characters")
        )));
    }
    Ok(())
}

pub struct Session {
    pub(crate) key: VaultKey,
    /// Needed to derive the key for an imported backup, which has its own salt.
    pub(crate) password: Zeroizing<String>,
    pub(crate) salt: Vec<u8>,
    pub data: VaultData,
}

impl Session {
    pub fn key(&self) -> &VaultKey {
        &self.key
    }
    pub fn salt(&self) -> &[u8] {
        &self.salt
    }
}

pub struct AppState {
    pub dir: PathBuf,
    pub sync: crate::sync::SyncTracker,
    #[cfg(test)]
    pub derives: std::sync::atomic::AtomicUsize,
    pub session: Mutex<Option<Session>>,
    /// Last event that triggered the pop-up, read by the alert window.
    pub alert: Mutex<Option<crate::calendar::AgendaItem>>,
    pub trash: crate::trash::Trash,
    /// GitHub/GitLab lists; dropped on lock like the rest of the plaintext.
    pub forges: crate::forge::cache::ForgeCache,
    /// Guests' directory photos; dropped on lock like the rest of the plaintext.
    pub guest_photos: crate::guest_photos::GuestPhotos,
    /// Contact photos as `data:` URLs; dropped on lock like the rest of the plaintext.
    pub contact_photos: crate::contacts::photos::ContactPhotos,
    /// Steam lists (wishlist deals, top sellers, catalog); dropped on lock with the rest.
    pub steam: crate::steam::SteamCache,
    /// Article thumbnails and feed favicons as `data:` URLs; capped, and dropped on lock with the rest.
    pub reads_thumbs: Capped<String, Option<String>>,
    pub reads_icons: Capped<String, Option<String>>,
    /// Market curves per (symbol, period); capped, and dropped on lock.
    pub market_history: Capped<(String, String), crate::market::History>,
    pub traffic: crate::traffic::cache::TrafficCache,
    /// Soonest upcoming event with a Meet link, refreshed by `tray_live::watch`; read by the tray and the join shortcut.
    pub next_meeting: Mutex<Option<crate::calendar::AgendaItem>>,
    /// Tasks still open "today" as the UI computes it (Rust can't: AGENTS.md timezone trap); folded into the badge count.
    pub badge_tasks: Mutex<u32>,
    /// First open task of "today" as the Tarefas tab last listed it, for the mini-dashboard's "Concluir".
    pub badge_next_task: Mutex<Option<crate::tray_live::NextTask>>,
    /// Serializes clipboard history load-modify-save so a watcher write can't undo a clear.
    pub clip_lock: Mutex<()>,
    /// Serializes Google config writes so a token refresh can't resurrect a disconnected account.
    pub drive_lock: Mutex<()>,
    /// Auto-lock baseline; background polls (clipboard, agenda) deliberately don't touch this.
    last_active: Mutex<i64>,
    /// Pause after wrong passwords; lives in memory, so a restart clears it.
    throttle: Mutex<crate::unlock_throttle::Throttle>,
}

impl AppState {
    pub fn new(dir: PathBuf) -> Self {
        Self {
            dir,
            sync: Default::default(),
            #[cfg(test)]
            derives: Default::default(),
            session: Mutex::new(None),
            alert: Mutex::new(None),
            trash: Default::default(),
            forges: Default::default(),
            guest_photos: Default::default(),
            contact_photos: Default::default(),
            steam: Default::default(),
            reads_thumbs: Default::default(),
            reads_icons: Default::default(),
            market_history: Default::default(),
            traffic: Default::default(),
            next_meeting: Mutex::new(None),
            badge_tasks: Mutex::new(0),
            badge_next_task: Mutex::new(None),
            clip_lock: Mutex::new(()),
            drive_lock: Mutex::new(()),
            last_active: Mutex::new(now_ms()),
            throttle: Default::default(),
        }
    }

    pub fn touch(&self) {
        *self.last_active.lock_safe() = now_ms();
    }

    pub fn idle_ms(&self) -> i64 {
        now_ms().saturating_sub(*self.last_active.lock_safe()).max(0)
    }

    #[cfg(test)]
    pub fn backdate_active(&self, ms_ago: i64) {
        *self.last_active.lock_safe() = now_ms().saturating_sub(ms_ago);
    }

    /// Returns `true` only on the lock transition, so the watchdog notifies the UI once per lock.
    pub fn lock_if_idle(&self, limit_ms: i64) -> bool {
        if !self.is_unlocked() || self.idle_ms() < limit_ms {
            return false;
        }
        self.lock();
        true
    }

    /// Manual lock (tray); `true` only on the transition, so the UI is told once.
    pub fn lock_now(&self) -> bool {
        let was_unlocked = self.is_unlocked();
        self.lock();
        was_unlocked
    }

    pub fn vault_exists(&self) -> bool {
        store::vault_path(&self.dir).exists()
    }

    pub fn create(&self, password: &str) -> Result<()> {
        if self.vault_exists() {
            return Err(AppError::AlreadyExists);
        }
        check_new_password(password)?;
        let salt = store::new_salt();
        let key = VaultKey::derive(password, &salt)?;
        let session = Session { key, password: Zeroizing::new(password.to_string()), salt, data: VaultData::default() };
        self.persist(&session, &session.data)?;
        self.sync_after_persist();
        *self.session.lock_safe() = Some(session);
        self.touch();
        crate::resilient::wake_watchers();
        Ok(())
    }

    pub fn unlock(&self, password: &str) -> Result<()> {
        let blob: SealedBlob = store::read_json(&store::vault_path(&self.dir))?.ok_or(AppError::NotFound)?;
        let salt = blob.salt_bytes()?;
        let key = blob.derive_key(password)?;
        let plain = blob.open(&key, VAULT_AAD)?;
        let data: VaultData = serde_json::from_slice(&plain)?;
        crate::password::finish_interrupted(&self.dir, &salt)?;
        // Best-effort: files left readable by others (older build, hand copy) become owner-only again.
        let tightened = crate::store_perms::tighten(&self.dir);
        if tightened > 0 {
            eprintln!("canto: {tightened} item(s) in the data folder were readable by others; now owner-only");
        }
        *self.session.lock_safe() = Some(Session { key, password: Zeroizing::new(password.to_string()), salt, data });
        self.touch();
        crate::resilient::wake_watchers();
        // Best-effort: images of notes deleted before the last lock are no longer undoable.
        let _ = self.note_images_gc(crate::note_images::ORPHAN_GRACE);
        // Best-effort: whatever showed up in a synced folder merges in right away.
        let _ = crate::sync::poll_and_merge(self); // the outcome lands in `self.sync` (status)
        Ok(())
    }

    /// The interactive unlock: honours the pause after wrong passwords (without deriving anything while it
    /// lasts) and keeps the access log, so a refused password shows up next to the successful unlocks.
    pub fn unlock_attempt(&self, password: &str, method: &str, now: i64) -> Result<()> {
        let wait = self.throttle.lock_safe().remaining_secs(now);
        if wait > 0 {
            return Err(AppError::Config(format!(
                "{} {wait} s {}",
                crate::lang::tr("aguarde", "wait"),
                crate::lang::tr("para tentar de novo", "before trying again")
            )));
        }
        match self.unlock(password) {
            Ok(()) => {
                self.throttle.lock_safe().succeeded();
                crate::unlock_log::record(&self.dir, method, now);
                Ok(())
            }
            Err(AppError::WrongPassword) => {
                self.throttle.lock_safe().failed(now);
                crate::unlock_log::record_failure(&self.dir, method, now);
                Err(AppError::WrongPassword)
            }
            Err(e) => Err(e),
        }
    }

    /// Copy of the session password, to encrypt it with biometrics. Never leaves the process.
    pub(crate) fn session_password(&self) -> Result<Zeroizing<String>> {
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        Ok(session.password.clone())
    }

    pub fn lock(&self) {
        *self.session.lock_safe() = None;
        crate::resilient::wake_watchers();
        self.trash.clear();
        self.forges.clear();
        self.guest_photos.clear();
        self.contact_photos.clear();
        self.steam.clear();
        self.reads_thumbs.clear();
        self.reads_icons.clear();
        self.market_history.clear();
        self.traffic.clear();
        *self.next_meeting.lock_safe() = None;
        *self.badge_tasks.lock_safe() = 0;
        *self.badge_next_task.lock_safe() = None;
    }

    pub fn is_unlocked(&self) -> bool {
        self.session.lock_safe().is_some()
    }

    fn persist(&self, session: &Session, data: &VaultData) -> Result<()> {
        let plain = Zeroizing::new(serde_json::to_vec(data)?);
        let blob = SealedBlob::seal(&session.key, &session.salt, &plain, VAULT_AAD, now_ms())?;
        store::write_json_atomic(&store::vault_path(&self.dir), &blob)
    }

    /// Best-effort, and deliberately called after the session lock is released: `export_now` only
    /// reads the vault file `persist` already wrote, but a synced folder that's momentarily
    /// unreachable (unmounted drive, offline cloud client materializing a placeholder) must never
    /// hold the mutex every other command needs, just because this one save also touches it.
    fn sync_after_persist(&self) {
        #[cfg(test)]
        test_hooks::delay_before_sync();
        let _ = crate::sync::export_tracked(self);
    }

    /// Single seam for the lock -> mutate -> persist-if-changed -> unlock -> sync-if-changed
    /// skeleton: `mutate`, `mutate_if` and `in_background` used to hand-copy this sequencing,
    /// which is what let two of them (ecff1f4, b2ee9f4) drift out of sync with the "release the
    /// lock before syncing" invariant. `f` reports whether it actually changed the data, since
    /// `in_background` and `mutate_if` must skip persist/sync entirely when nothing did.
    fn with_session<T>(&self, f: impl FnOnce(&mut VaultData) -> (T, bool)) -> Result<T> {
        let mut guard = self.session.lock_safe();
        let session = guard.as_mut().ok_or(AppError::Locked)?;
        // Mutating a draft keeps memory equal to disk when persist fails; the clone is small next to the re-seal.
        let mut draft = session.data.clone();
        let (out, reported) = f(&mut draft);
        // A caller that reports a change may still have written the values already in memory (a task saved
        // with nothing edited, the focus timer flushing the same seconds twice). Re-sealing the whole vault
        // for that costs ~120 ms at 22 MB, so the draft has to differ before the file is rewritten.
        let changed = reported && draft != session.data;
        if changed {
            self.persist(session, &draft)?;
            session.data = draft;
        }
        drop(guard);
        if changed {
            self.sync_after_persist();
        }
        Ok(out)
    }

    /// Applies a mutation to the unlocked vault and persists it in the same step.
    pub fn mutate<T>(&self, f: impl FnOnce(&mut VaultData) -> T) -> Result<T> {
        self.touch();
        self.with_session(|data| (f(data), true))
    }

    /// For background watchers: doesn't count as use and only persists when the closure says something changed.
    pub fn in_background<T>(&self, f: impl FnOnce(&mut VaultData) -> (T, bool)) -> Result<T> {
        self.with_session(f)
    }

    /// Hot path of the focus timer: changes one task's tracked seconds without cloning the whole vault,
    /// restoring the previous values if the sealed write fails. Returns whether the task still exists.
    pub fn add_task_time(&self, id: &str, secs: u32) -> Result<bool> {
        let mut guard = self.session.lock_safe();
        let session = guard.as_mut().ok_or(AppError::Locked)?;
        let Some(i) = session.data.tasks.iter().position(|t| t.id == id) else { return Ok(false) };
        let before = (session.data.tasks[i].tracked_secs, session.data.tasks[i].updated_at);
        let new_secs = before.0.saturating_add(secs);
        let new_at = next_version(before.1, now_ms());
        {
            let task = &mut session.data.tasks[i];
            task.tracked_secs = new_secs;
            task.updated_at = new_at;
        }
        if let Err(e) = self.persist(&*session, &session.data) {
            let task = &mut session.data.tasks[i];
            task.tracked_secs = before.0;
            task.updated_at = before.1;
            return Err(e);
        }
        drop(guard);
        self.sync_after_persist();
        Ok(true)
    }

    /// User mutation that might change nothing: persists only if `f` returns `true`.
    pub fn mutate_if(&self, f: impl FnOnce(&mut VaultData) -> bool) -> Result<()> {
        self.touch();
        self.with_session(|data| ((), f(data)))
    }

    pub fn read<T>(&self, f: impl FnOnce(&VaultData) -> T) -> Result<T> {
        self.touch();
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        Ok(f(&session.data))
    }

    /// Reads a sealed JSON file at `path`, decrypted with the session key. `None` when the file
    /// doesn't exist yet (a config never saved). Shared by drive/GitHub/GitLab config, which used
    /// to hand-copy this same open-and-decode shape three times.
    pub fn sealed<T: serde::de::DeserializeOwned>(&self, path: &std::path::Path, aad: &[u8]) -> Result<Option<T>> {
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        match store::read_json::<SealedBlob>(path)? {
            None => Ok(None),
            Some(blob) => {
                let plain = blob.open(&session.key, aad)?;
                Ok(Some(serde_json::from_slice(&plain)?))
            }
        }
    }

    /// Seals `value` with the session key and writes it atomically to `path`.
    pub fn save_sealed<T: serde::Serialize>(&self, path: &std::path::Path, aad: &[u8], value: &T) -> Result<()> {
        let guard = self.session.lock_safe();
        let session = guard.as_ref().ok_or(AppError::Locked)?;
        let plain = Zeroizing::new(serde_json::to_vec(value)?);
        let blob = SealedBlob::seal(&session.key, &session.salt, &plain, aad, now_ms())?;
        store::write_json_atomic(path, &blob)
    }

    /// Uses the envelope's own salt, not the session's: a backup made on another machine has its own salt.
    pub fn open_envelope(&self, blob: &SealedBlob) -> Result<VaultData> {
        // Argon2id takes hundreds of ms; copying the password out of the lock first keeps every other command
        // responsive while the backup key is derived.
        let password = self.session_password()?;
        #[cfg(test)]
        test_hooks::delay_before_derive();
        #[cfg(test)]
        self.derives.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
        let key = blob.derive_key(&password)?;
        let plain = blob.open(&key, VAULT_AAD).map_err(|e| match e {
            AppError::WrongPassword => AppError::Config(
                crate::lang::tr(
                    "o backup foi criado com outra senha mestra",
                    "the backup was created with another master password",
                )
                .into(),
            ),
            other => other,
        })?;
        Ok(serde_json::from_slice(&plain)?)
    }
}

/// Test-only seam: lets a concurrency test force `sync_after_persist` to run slowly and
/// deterministically, instead of depending on real (and flaky) filesystem latency to expose a
/// lock-held-too-long regression.
#[cfg(test)]
mod test_hooks {
    use std::sync::atomic::{AtomicU64, Ordering};

    static DELAY_MS: AtomicU64 = AtomicU64::new(0);
    static DERIVE_DELAY_MS: AtomicU64 = AtomicU64::new(0);

    pub(super) struct SlowSync;

    impl Drop for SlowSync {
        fn drop(&mut self) {
            DELAY_MS.store(0, Ordering::SeqCst);
        }
    }

    pub(super) struct SlowDerive;

    impl Drop for SlowDerive {
        fn drop(&mut self) {
            DERIVE_DELAY_MS.store(0, Ordering::SeqCst);
        }
    }

    pub(super) fn slow_sync(ms: u64) -> SlowSync {
        DELAY_MS.store(ms, Ordering::SeqCst);
        SlowSync
    }

    pub(super) fn slow_derive(ms: u64) -> SlowDerive {
        DERIVE_DELAY_MS.store(ms, Ordering::SeqCst);
        SlowDerive
    }

    pub(super) fn delay_before_sync() {
        let ms = DELAY_MS.load(Ordering::SeqCst);
        if ms > 0 {
            std::thread::sleep(std::time::Duration::from_millis(ms));
        }
    }

    pub(super) fn delay_before_derive() {
        let ms = DERIVE_DELAY_MS.load(Ordering::SeqCst);
        if ms > 0 {
            std::thread::sleep(std::time::Duration::from_millis(ms));
        }
    }
}

#[cfg(test)]
#[path = "vault_tests.rs"]
mod tests;
