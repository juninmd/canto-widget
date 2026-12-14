//! "Minha carteira": what the user holds of the assets the Mercado tab follows, sealed because it is their money.
//! Only the symbol, the quantity and the average price are kept; the result is computed in the UI from the live quotes.
use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Manager};

use crate::blocking::run;
use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::market::SYMBOLS;
use crate::vault::AppState;

pub const AAD: &[u8] = b"canto.wallet.v1";
/// There are 24 followed assets and one position per asset.
pub const MAX_POSITIONS: usize = SYMBOLS.len();
/// Far above any real holding; keeps a typo like 1e300 from becoming a number that breaks the totals.
const MAX_AMOUNT: f64 = 1e12;

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Position {
    /// Our id of the asset (`USD/BRL`, `IBOV`, `BTC/USD`), as in `SYMBOLS`.
    pub symbol: String,
    pub qty: f64,
    /// Average price paid, in the asset's own currency; 0 when unknown (the total then is left out by the UI).
    pub avg: f64,
}

#[derive(Debug, Default, Clone, Serialize, Deserialize)]
pub struct Wallet {
    #[serde(default)]
    pub positions: Vec<Position>,
}

/// What the webview may send: known assets only, sane numbers, one position per asset, in the order given.
pub fn clean(positions: Vec<Position>) -> std::result::Result<Vec<Position>, String> {
    let mut out: Vec<Position> = Vec::with_capacity(positions.len());
    for p in positions {
        if !SYMBOLS.iter().any(|(id, _, _)| *id == p.symbol) {
            return Err(tr("ativo desconhecido", "unknown asset").to_string());
        }
        let valid = |n: f64, min: f64| n.is_finite() && n >= min && n <= MAX_AMOUNT;
        if !valid(p.qty, f64::MIN_POSITIVE) || !valid(p.avg, 0.0) {
            return Err(tr("quantidade ou preço inválido", "invalid quantity or price").to_string());
        }
        if out.iter().any(|q| q.symbol == p.symbol) {
            return Err(tr("ativo repetido na carteira", "asset repeated in the wallet").to_string());
        }
        out.push(p);
    }
    if out.len() > MAX_POSITIONS {
        return Err(tr("carteira grande demais", "wallet too large").to_string());
    }
    Ok(out)
}

impl AppState {
    pub fn wallet(&self) -> Result<Wallet> {
        Ok(self.sealed(&crate::store::wallet_path(&self.dir), AAD)?.unwrap_or_default())
    }

    pub fn save_wallet(&self, wallet: &Wallet) -> Result<()> {
        self.save_sealed(&crate::store::wallet_path(&self.dir), AAD, wallet)
    }
}

#[tauri::command]
pub async fn wallet_get(app: AppHandle) -> Result<Vec<Position>> {
    run(move || {
        let state = app.state::<AppState>();
        if !state.is_unlocked() {
            return Err(AppError::Locked);
        }
        state.touch();
        Ok(state.wallet()?.positions)
    })
    .await
}

/// Replaces the whole list: the pane edits it as one thing and a partial write could never leave two tabs apart.
#[tauri::command]
pub async fn wallet_set(app: AppHandle, positions: Vec<Position>) -> Result<Vec<Position>> {
    let positions = clean(positions).map_err(AppError::Config)?;
    run(move || {
        let state = app.state::<AppState>();
        if !state.is_unlocked() {
            return Err(AppError::Locked);
        }
        state.save_wallet(&Wallet { positions: positions.clone() })?;
        state.touch();
        Ok(positions)
    })
    .await
}

#[cfg(test)]
#[path = "wallet_tests.rs"]
mod tests;
