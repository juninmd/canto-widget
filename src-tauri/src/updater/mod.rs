//! Updates from signed GitHub releases. The webview gets these two commands, never the updater plugin itself.
pub mod failure;

use crate::resilient::LockExt;
use std::sync::{Arc, Mutex};

use serde::Serialize;
use tauri::{Emitter, Manager, State};
use tauri_plugin_updater::{Update, UpdaterExt};

use crate::vault::AppState;
use failure::{from_reqwest, FailureKind, UpdateFailure};

type Result<T> = std::result::Result<T, UpdateFailure>;

pub const PROGRESS_EVENT: &str = "canto://update-progress";

/// The update found by the last check, installed only if the user asks for it.
#[derive(Default)]
pub struct PendingUpdate(Mutex<Option<Pending>>);

/// The update plus whether it was looked up with certificate checking off: its download inherits that.
struct Pending {
    update: Update,
    insecure: bool,
}

#[derive(Serialize, Debug, PartialEq)]
pub struct UpdateInfo {
    pub current: String,
    /// Newest published version, even when it is not newer than the running one.
    pub latest: String,
    pub available: bool,
    pub notes: String,
    pub date: Option<String>,
}

#[derive(Serialize, Clone)]
struct Progress {
    downloaded: u64,
    total: Option<u64>,
}

pub fn summarize(current: &str, published: Option<String>, found: Option<(&str, Option<String>)>) -> UpdateInfo {
    let available = found.is_some();
    let (notes, date) = found.map_or((String::new(), None), |(notes, date)| (notes.trim().to_string(), date));
    UpdateInfo {
        current: current.to_string(),
        latest: published.unwrap_or_else(|| current.to_string()),
        available,
        notes,
        date,
    }
}

fn failed(e: tauri_plugin_updater::Error) -> UpdateFailure {
    use tauri_plugin_updater::Error as E;
    match e {
        E::Minisign(_) | E::Base64(_) | E::SignatureUtf8(_) => {
            UpdateFailure::new(FailureKind::Signature, e.to_string())
        }
        E::ReleaseNotFound => UpdateFailure::new(FailureKind::NotFound, e.to_string()),
        E::Reqwest(inner) => from_reqwest(inner),
        E::Network(text) => UpdateFailure::new(FailureKind::Other, text),
        other => UpdateFailure::new(FailureKind::Other, other.to_string()),
    }
}

/// Asks the release endpoint; returns the newest published version and the update, if it is newer than the running one.
/// `insecure` skips the TLS certificate check for this one lookup (and the download that follows); the installer's
/// minisign signature is still verified against the embedded public key, so a forged server can only block an update.
async fn fetch(app: &tauri::AppHandle, insecure: bool) -> Result<(Option<String>, Option<Update>)> {
    let published: Arc<Mutex<Option<String>>> = Arc::default();
    let seen = published.clone();
    let vault = app.clone();
    let mut builder = app.updater_builder();
    if insecure {
        builder = builder.configure_client(|client| client.danger_accept_invalid_certs(true));
    }
    let update = builder
        .version_comparator(move |running, remote| {
            *seen.lock_safe() = Some(remote.version.to_string());
            remote.version > running
        })
        // Windows closes the app to run the installer: keys leave memory first.
        .on_before_exit(move || vault.state::<AppState>().lock())
        .build()
        .map_err(failed)?
        .check()
        .await
        .map_err(failed)?;
    let published = published.lock_safe().take();
    Ok((published, update))
}

#[tauri::command]
pub async fn update_check(
    app: tauri::AppHandle,
    pending: State<'_, PendingUpdate>,
    insecure: Option<bool>,
) -> Result<UpdateInfo> {
    let insecure = insecure.unwrap_or(false);
    let current = app.package_info().version.to_string();
    let (published, update) = fetch(&app, insecure).await?;
    let info = summarize(
        &current,
        published,
        update.as_ref().map(|u| (u.body.as_deref().unwrap_or_default(), u.date.map(|d| d.date().to_string()))),
    );
    *pending.0.lock_safe() = update.map(|update| Pending { update, insecure });
    Ok(info)
}

/// Downloads, checks the signature against the embedded public key and installs; then the app restarts.
#[tauri::command]
pub async fn update_install(
    app: tauri::AppHandle,
    pending: State<'_, PendingUpdate>,
    insecure: Option<bool>,
) -> Result<()> {
    let insecure = insecure.unwrap_or(false);
    // Cloned, not taken: a failed download (network, rate limit) must leave the update available for a retry.
    let cached = pending.0.lock_safe().as_ref().filter(|p| p.insecure == insecure).map(|p| p.update.clone());
    let update = match cached {
        Some(update) => update,
        // Lost check, or the user changed the certificate choice (the client is fixed when the update is built).
        None => {
            let (_, found) = fetch(&app, insecure).await?;
            let found =
                found.ok_or_else(|| UpdateFailure::new(FailureKind::UpToDate, "already on the latest version"))?;
            *pending.0.lock_safe() = Some(Pending { update: found.clone(), insecure });
            found
        }
    };
    let (mut downloaded, emitter) = (0u64, app.clone());
    update
        .download_and_install(
            move |chunk, total| {
                downloaded += chunk as u64;
                // Progress is cosmetic: a closed window must not abort the download.
                let _ = emitter.emit(PROGRESS_EVENT, Progress { downloaded, total });
            },
            || {},
        )
        .await
        .map_err(failed)?;
    app.restart()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_newer_release_is_offered_with_its_notes_and_date() {
        let info = summarize("0.1.0", Some("0.2.0".into()), Some((" Correções\n", Some("2026-09-18".into()))));
        assert_eq!(
            info,
            UpdateInfo {
                current: "0.1.0".into(),
                latest: "0.2.0".into(),
                available: true,
                notes: "Correções".into(),
                date: Some("2026-09-18".into()),
            }
        );
    }

    #[test]
    fn a_tampered_download_is_a_signature_failure_never_a_network_one() {
        let bad = failed(tauri_plugin_updater::Error::SignatureUtf8("x".into()));
        assert_eq!(bad.kind, FailureKind::Signature);
        assert_eq!(failed(tauri_plugin_updater::Error::ReleaseNotFound).kind, FailureKind::NotFound);
    }

    #[test]
    fn up_to_date_still_shows_the_published_version() {
        let info = summarize("0.2.0", Some("0.2.0".into()), None);
        assert!(!info.available);
        assert_eq!(info.latest, "0.2.0");
        assert_eq!(info.notes, "");
    }

    #[test]
    fn a_local_build_ahead_of_the_release_is_not_offered_a_downgrade() {
        let info = summarize("0.3.0-dev", Some("0.2.0".into()), None);
        assert!(!info.available);
        assert_eq!(info.latest, "0.2.0", "the screen must say which version is published, not echo the local one");
    }
}
