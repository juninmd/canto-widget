pub mod cmd;
#[cfg(windows)]
pub mod hello;
#[cfg(target_os = "macos")]
pub mod hello_mac;

use base64::{engine::general_purpose::STANDARD as B64, Engine};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::path::{Path, PathBuf};
use zeroize::Zeroizing;

use crate::crypto::VaultKey;
use crate::error::{AppError, Result};
use crate::store;

const AAD: &[u8] = b"canto.biometria.v1";
const DOMAIN: &[u8] = b"canto.hello.kdf.v1";
const VERSION: u32 = 1;

/// Whoever signs the challenge with a key pinned to hardware, unlocked only by biometrics/PIN.
pub trait Signer {
    fn sign(&self, challenge: &[u8]) -> Result<Vec<u8>>;
}

/// Encrypted with a key derived from the challenge signature; useless without the TPM and user gesture, and never goes into an exported backup.
#[derive(Serialize, Deserialize)]
struct Envelope {
    #[serde(rename = "versao", alias = "versao")]
    version: u32,
    #[serde(alias = "desafio")]
    challenge: String,
    nonce: String,
    #[serde(alias = "cifrado")]
    ciphertext: String,
}

pub fn path(dir: &Path) -> PathBuf {
    dir.join("biometria.json")
}

pub fn enabled(dir: &Path) -> bool {
    path(dir).exists()
}

/// For a backend that doesn't use the envelope below (macOS's Keychain stores the password itself):
/// just the presence marker `enabled`/`disable` already check for.
#[cfg(target_os = "macos")]
pub fn mark(dir: &Path) -> Result<()> {
    store::write_json_atomic(&path(dir), &serde_json::json!({ "versao": VERSION }))
}

/// Requires a deterministic signature (RSA PKCS#1 v1.5, like Windows Hello's) so the key can be reconstructed.
fn derive_key(signature: &[u8]) -> VaultKey {
    let mut h = Sha256::new();
    h.update(DOMAIN);
    h.update(signature);
    let mut bytes: [u8; 32] = h.finalize().into();
    let k = VaultKey::from_bytes(bytes);
    zeroize::Zeroize::zeroize(&mut bytes);
    k
}

pub fn enable(dir: &Path, password: &str, signer: &dyn Signer) -> Result<()> {
    let mut challenge = [0u8; 32];
    rand::fill(&mut challenge);
    let signature = Zeroizing::new(signer.sign(&challenge)?);
    let (nonce, ciphertext) = derive_key(&signature).encrypt(password.as_bytes(), AAD)?;
    let env = Envelope {
        version: VERSION,
        challenge: B64.encode(challenge),
        nonce: B64.encode(nonce),
        ciphertext: B64.encode(ciphertext),
    };
    store::write_json_atomic(&path(dir), &env)
}

/// Enables and immediately reopens, so hardware whose signature changes per call (e.g. RSA-PSS) is rejected here, not on the lock screen.
pub fn enable_verified(dir: &Path, password: &str, signer: &dyn Signer) -> Result<()> {
    enable(dir, password, signer)?;
    match open(dir, signer) {
        Ok(back) if back.as_str() == password => Ok(()),
        other => {
            let _ = disable(dir);
            Err(match other {
                Err(AppError::Config(m)) if m.contains("não confere") || m.contains("don't match") => AppError::Config(
                    crate::lang::tr(
                        "este dispositivo não gera assinatura estável; biometria não pode proteger a senha aqui",
                        "this device does not produce a stable signature; biometrics cannot protect the password here",
                    )
                    .into(),
                ),
                Err(e) => e,
                Ok(_) => AppError::Crypto("biometria devolveu outra senha".into()),
            })
        }
    }
}

pub fn open(dir: &Path, signer: &dyn Signer) -> Result<Zeroizing<String>> {
    let env: Envelope = store::read_json(&path(dir))?.ok_or_else(|| {
        AppError::Config(
            crate::lang::tr("desbloqueio por biometria não está ativo", "biometric unlock is not enabled").into(),
        )
    })?;
    if env.version != VERSION {
        return Err(AppError::Format(
            crate::lang::tr(
                "biometria de versão desconhecida; ative de novo",
                "unknown biometrics version; enable again",
            )
            .into(),
        ));
    }
    let b = |s: &str| B64.decode(s).map_err(|e| AppError::Format(e.to_string()));
    let signature = Zeroizing::new(signer.sign(&b(&env.challenge)?)?);
    let plain = derive_key(&signature).decrypt(&b(&env.nonce)?, &b(&env.ciphertext)?, AAD).map_err(|_| {
        AppError::Config(
            crate::lang::tr(
                "a biometria não confere com a deste cofre; ative de novo",
                "biometrics don't match this vault's; enable again",
            )
            .into(),
        )
    })?;
    String::from_utf8(plain)
        .map(Zeroizing::new)
        .map_err(|_| AppError::Format(crate::lang::tr("biometria corrompida", "corrupted biometrics").into()))
}

pub fn disable(dir: &Path) -> Result<()> {
    match std::fs::remove_file(path(dir)) {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(e.into()),
        _ => Ok(()),
    }
}

#[cfg(test)]
mod tests;
