pub mod cmd;
pub mod files;

use serde::{Deserialize, Serialize};

use crate::error::{net_text, redact, AppError, Result};
use crate::oauth::{Pkce, SCOPE, TOKEN_URL};

#[derive(Clone, Default, Serialize, Deserialize)]
pub struct DriveTokens {
    pub refresh_token: String,
    #[serde(default)]
    pub access_token: String,
    #[serde(default)]
    pub expires_at: i64,
}

impl std::fmt::Debug for DriveTokens {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.debug_struct("DriveTokens")
            .field("refresh_token", &redact(&self.refresh_token))
            .field("access_token", &redact(&self.access_token))
            .field("expires_at", &self.expires_at)
            .finish()
    }
}

#[derive(Deserialize)]
struct TokenResponse {
    access_token: String,
    #[serde(default)]
    refresh_token: Option<String>,
    #[serde(default)]
    expires_in: i64,
}

/// Same settings as every other Google call, so the token refresh rides the shared pooled client.
fn client() -> Result<reqwest::blocking::Client> {
    crate::google::api::client()
}

fn token_refusal(status: u16, body: &str) -> AppError {
    if crate::google::api::grant_refused(status, body) {
        return crate::google::api::reconnect_error();
    }
    let detail: String = crate::google::api::without_secrets(body).chars().take(200).collect();
    AppError::Drive(format!("token endpoint respondeu {status}: {detail}"))
}

fn post_token(form: &[(&str, &str)]) -> Result<TokenResponse> {
    let res = client()?.post(TOKEN_URL).form(form).send().map_err(|e| AppError::Drive(net_text(e)))?;
    if !res.status().is_success() {
        let status = res.status().as_u16();
        let body = res.text().unwrap_or_default();
        return Err(token_refusal(status, &body));
    }
    res.json().map_err(|e| AppError::Drive(net_text(e)))
}

pub fn authorize_url(client_id: &str, redirect_uri: &str, pkce: &Pkce) -> String {
    let q = [
        ("client_id", client_id),
        ("redirect_uri", redirect_uri),
        ("response_type", "code"),
        ("scope", SCOPE),
        ("code_challenge", pkce.challenge.as_str()),
        ("code_challenge_method", "S256"),
        ("access_type", "offline"),
        ("prompt", "consent"),
        ("state", pkce.state.as_str()),
    ];
    let qs = q.iter().map(|(k, v)| format!("{k}={}", urlencode(v))).collect::<Vec<_>>().join("&");
    format!("{}?{qs}", crate::oauth::AUTH_URL)
}

fn urlencode(s: &str) -> String {
    url::form_urlencoded::byte_serialize(s.as_bytes()).collect()
}

pub fn exchange_code(
    client_id: &str,
    client_secret: &str,
    redirect_uri: &str,
    code: &str,
    verifier: &str,
) -> Result<DriveTokens> {
    let mut form = vec![
        ("client_id", client_id),
        ("code", code),
        ("code_verifier", verifier),
        ("grant_type", "authorization_code"),
        ("redirect_uri", redirect_uri),
    ];
    if !client_secret.is_empty() {
        form.push(("client_secret", client_secret));
    }
    let res = post_token(&form)?;
    let refresh_token = res.refresh_token.ok_or_else(|| {
        AppError::Drive("Google não devolveu refresh_token; revogue o acesso e conecte de novo".into())
    })?;
    Ok(DriveTokens {
        refresh_token,
        access_token: res.access_token,
        expires_at: crate::model::now_ms().saturating_add(res.expires_in.max(0).saturating_mul(1000)),
    })
}

/// Renews the access token when less than 60s of validity remain.
pub fn fresh_access_token(tokens: &mut DriveTokens, client_id: &str, client_secret: &str) -> Result<String> {
    if !tokens.access_token.is_empty() && tokens.expires_at.saturating_sub(crate::model::now_ms()) > 60_000 {
        return Ok(tokens.access_token.clone());
    }
    let mut form = vec![
        ("client_id", client_id),
        ("refresh_token", tokens.refresh_token.as_str()),
        ("grant_type", "refresh_token"),
    ];
    if !client_secret.is_empty() {
        form.push(("client_secret", client_secret));
    }
    let res = post_token(&form)?;
    tokens.access_token = res.access_token.clone();
    tokens.expires_at = crate::model::now_ms().saturating_add(res.expires_in.max(0).saturating_mul(1000));
    Ok(res.access_token)
}

#[cfg(test)]
mod tests {
    #[test]
    fn debug_output_hides_both_google_tokens() {
        let t = super::DriveTokens {
            refresh_token: "1//refresh".into(),
            access_token: "ya29.access".into(),
            expires_at: 9,
        };
        let shown = format!("{t:?}");
        assert!(!shown.contains("1//refresh") && !shown.contains("ya29"), "{shown}");
        assert!(shown.contains("expires_at: 9"), "{shown}");
    }

    #[test]
    fn a_revoked_refresh_token_asks_for_a_reconnect() {
        for body in [r#"{"error":"invalid_grant"}"#, r#"{"error":"invalid_token"}"#, r#"{"error":"deleted_client"}"#] {
            for status in [400, 401] {
                let text = super::token_refusal(status, body).text("pt-BR");
                assert_eq!(
                    text,
                    "reconecte o Google em Ajustes para liberar Gmail, Tarefas, Drive, Contatos e as respostas da Agenda"
                );
            }
        }
        assert!(super::token_refusal(500, r#"{"error":"invalid_grant"}"#)
            .text("pt-BR")
            .contains("token endpoint respondeu 500"));
    }

    #[test]
    fn other_token_refusals_are_bounded_and_never_echo_a_credential() {
        let body =
            format!(r#"{{"error":"invalid_request","refresh_token":"1//segredo","detail":"{}"}}"#, "x".repeat(400));
        let text = super::token_refusal(400, &body).text("pt-BR");
        assert!(text.contains("token endpoint respondeu 400: "), "{text}");
        assert!(!text.contains("1//segredo"), "{text}");
        assert!(text.len() <= "google: token endpoint respondeu 400: ".len() + 200, "{text}");
    }
}
