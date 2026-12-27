use super::*;

/// Fake, deterministic signer, like Hello's RSA.
struct Fake(&'static [u8]);
impl Signer for Fake {
    fn sign(&self, challenge: &[u8]) -> Result<Vec<u8>> {
        Ok(Sha256::new().chain_update(self.0).chain_update(challenge).finalize().to_vec())
    }
}
struct Canceled;
impl Signer for Canceled {
    fn sign(&self, _: &[u8]) -> Result<Vec<u8>> {
        Err(AppError::Config(crate::lang::tr("cancelado", "canceled").into()))
    }
}

fn dir(name: &str) -> PathBuf {
    let d = std::env::temp_dir().join(format!("canto-bio-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    d
}

#[test]
fn same_hardware_key_returns_the_password() {
    let d = dir("ok");
    enable(&d, "senha-mestra-ç", &Fake(b"tpm-1")).unwrap();
    assert_eq!(open(&d, &Fake(b"tpm-1")).unwrap().as_str(), "senha-mestra-ç");
    let _ = std::fs::remove_dir_all(&d);
}

#[test]
fn file_does_not_store_the_password_in_plaintext() {
    let d = dir("claro");
    enable(&d, "senha-mestra", &Fake(b"tpm-1")).unwrap();
    let raw = std::fs::read_to_string(path(&d)).unwrap();
    assert!(!raw.contains("senha-mestra") && !raw.contains(&B64.encode("senha-mestra")));
    let _ = std::fs::remove_dir_all(&d);
}

#[test]
fn different_hardware_key_or_tampered_file_does_not_open() {
    let d = dir("outra");
    enable(&d, "senha-mestra", &Fake(b"tpm-1")).unwrap();
    assert!(open(&d, &Fake(b"tpm-2")).is_err(), "opened with another machine's key");
    let mut env: Envelope = store::read_json(&path(&d)).unwrap().unwrap();
    let mut ct = B64.decode(&env.ciphertext).unwrap();
    ct[0] ^= 1;
    env.ciphertext = B64.encode(ct);
    store::write_json_atomic(&path(&d), &env).unwrap();
    assert!(open(&d, &Fake(b"tpm-1")).is_err(), "accepted a tampered envelope");
    let _ = std::fs::remove_dir_all(&d);
}

/// Signs with a random salt, like RSA-PSS: the key never reconstructs.
struct Unstable;
impl Signer for Unstable {
    fn sign(&self, challenge: &[u8]) -> Result<Vec<u8>> {
        let mut salt = [0u8; 16];
        rand::fill(&mut salt);
        Ok(Sha256::new().chain_update(salt).chain_update(challenge).finalize().to_vec())
    }
}

#[test]
fn unstable_signature_is_rejected_on_enable_without_leaving_a_file() {
    let d = dir("instavel");
    let err = enable_verified(&d, "senha-mestra", &Unstable).unwrap_err();
    assert!(err.to_string().contains("assinatura estável"), "{err}");
    assert!(!enabled(&d), "left biometric enabled but it will never open");
    enable_verified(&d, "senha-mestra", &Fake(b"tpm-1")).unwrap();
    assert!(enabled(&d));
    let _ = std::fs::remove_dir_all(&d);
}

#[test]
fn canceling_the_prompt_creates_or_deletes_nothing() {
    let d = dir("cancela");
    assert!(enable(&d, "senha-mestra", &Canceled).is_err());
    assert!(!enabled(&d));
    enable(&d, "senha-mestra", &Fake(b"tpm-1")).unwrap();
    assert!(open(&d, &Canceled).is_err());
    assert!(enabled(&d), "canceling the prompt disabled biometric");
    disable(&d).unwrap();
    disable(&d).unwrap();
    assert!(!enabled(&d));
    let _ = std::fs::remove_dir_all(&d);
}

#[test]
fn envelope_deserializes_legacy_portuguese_keys() {
    let legacy = r#"{"versao":1,"desafio":"YQ==","nonce":"Yg==","cifrado":"Yw=="}"#;
    let env: Envelope = serde_json::from_str(legacy).unwrap();
    assert_eq!(env.version, 1);
    assert_eq!(env.challenge, "YQ==");
    assert_eq!(env.ciphertext, "Yw==");
}
