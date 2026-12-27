//! The list of accounts, sealed on disk.
use std::path::Path;
use std::sync::Mutex;

use super::{config, path, Account, Tool, AAD};
use crate::error::Result;
use crate::resilient::LockExt;
use crate::vault::AppState;

const MAX_ACCOUNTS: usize = 12;

/// Two spellings of the same folder are the same account.
fn same_folder(a: &Path, b: &Path) -> bool {
    let real = |p: &Path| std::fs::canonicalize(p).unwrap_or_else(|_| p.to_path_buf());
    real(a) == real(b)
}

#[derive(Default)]
struct Inner {
    loaded: bool,
    list: Vec<Account>,
}

#[derive(Default)]
pub struct Accounts(Mutex<Inner>);

impl Accounts {
    /// Whether this call was the one that read the file.
    pub fn ensure_loaded(&self, state: &AppState) -> Result<bool> {
        let mut inner = self.0.lock_safe();
        if inner.loaded {
            return Ok(false);
        }
        inner.list = state.sealed(&path(&state.dir), AAD)?.unwrap_or_default();
        inner.loaded = true;
        Ok(true)
    }

    pub fn reset(&self) {
        *self.0.lock_safe() = Inner::default();
    }

    pub fn list(&self) -> Vec<Account> {
        self.0.lock_safe().list.clone()
    }

    pub fn get(&self, id: &str) -> Result<Account> {
        let found = self.0.lock_safe().list.iter().find(|a| a.id == id).cloned();
        found.ok_or_else(|| config("conta não encontrada", "account not found"))
    }

    pub fn room_for(&self, new: &Account) -> Result<()> {
        let inner = self.0.lock_safe();
        let taken = |a: &Account| {
            a.tool == new.tool
                && if new.tool == Tool::Litellm {
                    a.url == new.url && a.key == new.key
                } else {
                    same_folder(&a.folder, &new.folder)
                }
        };
        if inner.list.iter().any(taken) {
            return Err(config("esta conta já está na lista", "this account is already on the list"));
        }
        if inner.list.len() >= MAX_ACCOUNTS {
            return Err(config("no máximo 12 contas", "at most 12 accounts"));
        }
        Ok(())
    }

    /// Written before memory changes: a disk that refuses leaves the list as it was on both sides.
    fn change(&self, state: &AppState, f: impl FnOnce(&mut Vec<Account>)) -> Result<()> {
        let mut inner = self.0.lock_safe();
        let mut next = inner.list.clone();
        f(&mut next);
        state.save_sealed(&path(&state.dir), AAD, &next)?;
        inner.list = next;
        Ok(())
    }

    pub fn add(&self, state: &AppState, account: Account) -> Result<()> {
        self.room_for(&account)?;
        self.change(state, |list| list.push(account))
    }

    pub fn show(&self, state: &AppState, id: &str, on: bool) -> Result<()> {
        self.change(state, |list| list.iter_mut().filter(|a| a.id == id).for_each(|a| a.on = on))
    }

    pub fn remove(&self, state: &AppState, id: &str) -> Result<()> {
        self.change(state, |list| list.retain(|a| a.id != id))
    }
}
