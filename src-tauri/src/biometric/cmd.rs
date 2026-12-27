#[cfg(desktop)]
use tauri::Manager;
use tauri::State;

use crate::biometric;
use crate::error::{AppError, Result};
use crate::model::now_ms;
use crate::vault::AppState;

#[derive(serde::Serialize)]
pub struct BiometricStatus {
    available: bool,
    enabled: bool,
    name: &'static str,
}

#[cfg(windows)]
use crate::biometric::hello::{available, create, delete, NAME, VAULT};

#[cfg(target_os = "macos")]
use crate::biometric::hello_mac::{available, delete, NAME};

#[cfg(not(any(windows, target_os = "macos")))]
mod platform {
    use crate::error::{AppError, Result};
    pub const NAME: &str = "biometria";
    pub struct Platform;
    pub const VAULT: Platform = Platform;
    impl crate::biometric::Signer for Platform {
        fn sign(&self, _: &[u8]) -> Result<Vec<u8>> {
            Err(AppError::Config(
                crate::lang::tr("biometria indisponível neste sistema", "biometrics unavailable on this system").into(),
            ))
        }
    }
    pub fn available() -> bool {
        false
    }
    pub fn create() -> Result<Platform> {
        Err(AppError::Config(
            crate::lang::tr("biometria indisponível neste sistema", "biometrics unavailable on this system").into(),
        ))
    }
    pub fn delete() {}
}
#[cfg(not(any(windows, target_os = "macos")))]
use platform::{available, create, delete, NAME, VAULT};

/// Mobile has no always-on-top window to step aside from.
#[cfg(not(desktop))]
fn without_always_on_top<T>(_app: &tauri::AppHandle, f: impl FnOnce() -> T) -> T {
    f()
}

/// The system prompt opens behind an "always on top" window; release it during the gesture.
#[cfg(desktop)]
fn without_always_on_top<T>(app: &tauri::AppHandle, f: impl FnOnce() -> T) -> T {
    let win = app.get_webview_window("main");
    let always_on_top = app.state::<crate::window::state::WindowState>().cfg().always_on_top;
    if let Some(w) = &win {
        let _ = w.set_always_on_top(false);
    }
    let out = f();
    if let Some(w) = &win {
        let _ = w.set_always_on_top(always_on_top);
    }
    out
}

#[tauri::command(async)]
pub fn biometric_status(state: State<'_, AppState>) -> BiometricStatus {
    BiometricStatus { available: available(), enabled: biometric::enabled(&state.dir), name: NAME }
}

/// Async on purpose: the prompt blocks until the gesture and must not stall the UI thread.
#[cfg(not(target_os = "macos"))]
#[tauri::command(async)]
pub fn biometric_enable(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<()> {
    let password = state.session_password()?;
    without_always_on_top(&app, || {
        let key = create()?;
        biometric::enable_verified(&state.dir, &password, &key)
    })
}

/// The Keychain, not `biometric::enable_verified`, does the signing-less store-then-reopen dance here.
#[cfg(target_os = "macos")]
#[tauri::command(async)]
pub fn biometric_enable(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<()> {
    let password = state.session_password()?;
    without_always_on_top(&app, || crate::biometric::hello_mac::enable_verified(&password))?;
    biometric::mark(&state.dir)
}

#[cfg(not(target_os = "macos"))]
#[tauri::command(async)]
pub fn biometric_unlock(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<()> {
    let password = without_always_on_top(&app, || biometric::open(&state.dir, &VAULT)).inspect_err(|e| {
        if crate::unlock::log::is_refused_verification(e) {
            crate::unlock::log::record_failure(&state.dir, "windows_hello", now_ms());
        }
    })?;
    match state.unlock(&password) {
        Ok(()) => {
            crate::unlock::log::record(&state.dir, "windows_hello", now_ms());
            Ok(())
        }
        // Vault recreated with another password: the stored copy is now useless.
        Err(AppError::WrongPassword) => {
            let _ = biometric::disable(&state.dir);
            Err(AppError::Config(format!(
                "{} {NAME} {}",
                crate::lang::tr("a senha mestra mudou; ative o", "the master password changed; enable"),
                crate::lang::tr("de novo em Ajustes", "again in Settings")
            )))
        }
        Err(e) => Err(e),
    }
}

#[cfg(target_os = "macos")]
#[tauri::command(async)]
pub fn biometric_unlock(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<()> {
    let password = match without_always_on_top(&app, crate::biometric::hello_mac::open) {
        Ok(p) => p,
        // Without the Keychain entitlement the stored item can never open: drop the Touch ID marker so the
        // lock screen stops offering it and falls back to the master password.
        Err(AppError::Config(m)) => {
            let _ = biometric::disable(&state.dir);
            return Err(AppError::Config(m));
        }
        Err(e) => return Err(e),
    };
    match state.unlock(&password) {
        Ok(()) => {
            crate::unlock::log::record(&state.dir, "touch_id", now_ms());
            Ok(())
        }
        // Vault recreated with another password: the stored copy is now useless.
        Err(AppError::WrongPassword) => {
            delete();
            let _ = biometric::disable(&state.dir);
            Err(AppError::Config(format!(
                "{} {NAME} {}",
                crate::lang::tr("a senha mestra mudou; ative o", "the master password changed; enable"),
                crate::lang::tr("de novo em Ajustes", "again in Settings")
            )))
        }
        Err(e) => Err(e),
    }
}

#[tauri::command(async)]
pub fn biometric_disable(state: State<'_, AppState>) -> Result<()> {
    // TPM credential first: if deleting the file fails, no orphan key is left on the system.
    delete();
    biometric::disable(&state.dir)
}

/// Deletes the real system credential. Never call from tests: it shares the name with the installed app.
pub fn delete_credential() {
    delete();
}
