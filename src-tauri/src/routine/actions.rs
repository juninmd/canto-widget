//! What a step does by itself: open a page, open a program or call a webhook. Kept sealed on this machine and out of
//! the vault: a program path only exists here, and two synced computers must not both call the same webhook.
use std::collections::HashMap;
use std::path::{Path, PathBuf};

use serde::{Deserialize, Serialize};

use super::run::LastRun;
use crate::error::{redact, Result};
use crate::vault::AppState;

pub const AAD: &[u8] = b"canto.routines.v1";

pub fn path(dir: &Path) -> PathBuf {
    dir.join("rotinas.json")
}

#[derive(Debug, Clone, Copy, Default, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "UPPERCASE")]
pub enum Method {
    Get,
    #[default]
    Post,
    Put,
    Patch,
    Delete,
}

#[derive(Clone, Serialize, Deserialize, PartialEq)]
pub struct Webhook {
    pub method: Method,
    pub url: String,
    #[serde(default)]
    pub body: String,
    /// Header that carries `secret`, like `Authorization`; both empty when the service needs none.
    #[serde(default)]
    pub header: String,
    #[serde(default)]
    pub secret: String,
}

impl std::fmt::Debug for Webhook {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("Webhook").field("url", &redact(&self.url)).field("secret", &redact(&self.secret)).finish()
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum Action {
    Page { url: String },
    Program { path: String, args: String },
    Webhook(Webhook),
}

/// What the webview may see: many services put the credential in the webhook's address, so only its host goes.
#[derive(Debug, Clone, Serialize, PartialEq)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum ActionView {
    Page { url: String },
    Program { path: String, args: String },
    Webhook { method: Method, host: String, body: String, header: String, has_secret: bool },
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
pub struct Settings {
    /// Runs its actions alone when its time comes.
    #[serde(default)]
    pub auto: bool,
    /// `task::reminder::key` of the last run on schedule: a restart inside the tolerance must not repeat it.
    #[serde(default)]
    pub last_auto: String,
    #[serde(default)]
    pub last_run: Option<LastRun>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
pub struct Book {
    /// By step id, which is the same on every day of the routine.
    #[serde(default)]
    pub actions: HashMap<String, Action>,
    /// By series.
    #[serde(default)]
    pub routines: HashMap<String, Settings>,
}

impl AppState {
    pub fn routine_book(&self) -> Result<Book> {
        Ok(self.sealed(&path(&self.dir), AAD)?.unwrap_or_default())
    }

    pub fn save_routine_book(&self, book: &Book) -> Result<()> {
        self.save_sealed(&path(&self.dir), AAD, book)
    }
}

pub fn host(url: &str) -> String {
    url::Url::parse(url).ok().and_then(|u| u.host_str().map(String::from)).unwrap_or_default()
}

impl Action {
    pub fn view(&self) -> ActionView {
        match self.clone() {
            Action::Page { url } => ActionView::Page { url },
            Action::Program { path, args } => ActionView::Program { path, args },
            Action::Webhook(w) => ActionView::Webhook {
                method: w.method,
                host: host(&w.url),
                body: w.body,
                header: w.header,
                has_secret: !w.secret.is_empty(),
            },
        }
    }
}

impl Book {
    pub fn programs(&self) -> impl Iterator<Item = String> + '_ {
        self.actions
            .values()
            .filter_map(|a| if let Action::Program { path, .. } = a { Some(path.clone()) } else { None })
    }
}
