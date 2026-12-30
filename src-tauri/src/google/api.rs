//! Shared HTTP plumbing for Gmail, Google Tasks, Drive and Contacts: one client and one reading of Google's refusals.
use std::time::Duration;

use reqwest::blocking::{Client, RequestBuilder};
use serde::de::DeserializeOwned;

use crate::error::{AppError, Result};

pub fn client() -> Result<Client> {
    static CLIENT: std::sync::OnceLock<Client> = std::sync::OnceLock::new();
    crate::net::shared(&CLIENT, || crate::net::client_builder().timeout(Duration::from_secs(30)).build())
        .map_err(|e| AppError::Drive(crate::error::net_text(e)))
}

pub fn send<T: DeserializeOwned>(service: &str, request: RequestBuilder) -> Result<T> {
    let res = request.send().map_err(|e| AppError::Drive(crate::error::net_text(e)))?;
    let status = res.status().as_u16();
    if (200..300).contains(&status) {
        return res.json().map_err(|e| AppError::Drive(crate::error::net_text(e)));
    }
    Err(refusal(service, status, &res.text().unwrap_or_default()))
}

/// The one recovery from a grant Google no longer honours: sign in again with every scope.
pub(crate) fn reconnect_error() -> AppError {
    AppError::Config(
        crate::lang::tr(
            "reconecte o Google em Ajustes para liberar Gmail, Tarefas, Drive, Contatos e as respostas da Agenda",
            "reconnect Google in Settings to allow Gmail, Tasks, Drive, Contacts and Calendar replies",
        )
        .into(),
    )
}

/// A revoked, expired or deleted grant answers 400/401 with one of these codes instead of a raw HTTP failure.
pub(crate) fn grant_refused(status: u16, body: &str) -> bool {
    matches!(status, 400 | 401)
        && ["invalid_grant", "invalid_token", "deleted_client"].iter().any(|code| body.contains(code))
}

/// Keeps a refusal body bounded and drops the token fields a server could echo back.
pub(crate) fn without_secrets(body: &str) -> String {
    let Ok(mut value) = serde_json::from_str::<serde_json::Value>(body) else {
        return body.to_string();
    };
    scrub_secrets(&mut value);
    value.to_string()
}

fn scrub_secrets(value: &mut serde_json::Value) {
    match value {
        serde_json::Value::Object(map) => {
            for (key, inner) in map.iter_mut() {
                if matches!(key.as_str(), "refresh_token" | "access_token" | "id_token" | "client_secret" | "token") {
                    *inner = serde_json::Value::String("<redacted>".into());
                } else {
                    scrub_secrets(inner);
                }
            }
        }
        serde_json::Value::Array(items) => items.iter_mut().for_each(scrub_secrets),
        _ => {}
    }
}

/// A grant from before these integrations lacks their scopes: the fix is reconnecting, so say that instead of the raw 403.
pub fn refusal(service: &str, status: u16, body: &str) -> AppError {
    if grant_refused(status, body)
        || (status == 403
            && (body.contains("ACCESS_TOKEN_SCOPE_INSUFFICIENT") || body.contains("insufficient authentication")))
    {
        return reconnect_error();
    }
    if status == 403 && (body.contains("SERVICE_DISABLED") || body.contains("accessNotConfigured")) {
        let what = crate::lang::tr(
            "API desativada no projeto do Google Cloud deste Client ID",
            "API disabled in this Client ID's Google Cloud project",
        );
        // Google names the console page that turns the API on; the tab offers it as a button.
        return AppError::Drive(match activation_url(body) {
            Some(url) => format!("{service}: {what}. {} {url}", crate::lang::tr("Ative em", "Enable it at")),
            None => format!("{service}: {what}"),
        });
    }
    let detail: String = without_secrets(body).chars().take(200).collect();
    AppError::Drive(format!("{service} respondeu {status}: {detail}"))
}

/// The Google Cloud console link a SERVICE_DISABLED refusal carries; only Google's own console hosts are kept.
fn activation_url(body: &str) -> Option<String> {
    ["https://console.developers.google.com/", "https://console.cloud.google.com/"].iter().find_map(|host| {
        let start = body.find(host)?;
        let url: String = body[start..]
            .chars()
            .take_while(|c| c.is_ascii_alphanumeric() || "/:.?=&_-%".contains(*c))
            .take(300)
            .collect();
        Some(url)
    })
}

/// Ids Google hands out (messages, tasks, files) are URL-safe tokens; anything else from the webview is refused.
pub fn valid_id(id: &str) -> bool {
    (1..=200).contains(&id.len()) && id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-' || b == b'_')
}

pub fn check_id(id: &str) -> Result<()> {
    if valid_id(id) {
        Ok(())
    } else {
        Err(AppError::Config(crate::lang::tr("id inválido", "invalid id").into()))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_grant_without_the_new_scopes_asks_for_a_reconnect() {
        let body = r#"{"error":{"code":403,"details":[{"reason":"ACCESS_TOKEN_SCOPE_INSUFFICIENT"}]}}"#;
        let text = refusal("gmail", 403, body).text("pt-BR");
        assert!(text.starts_with("reconecte o Google") || text.starts_with("reconnect Google"), "{text}");
    }

    #[test]
    fn a_revoked_or_deleted_grant_asks_for_a_reconnect() {
        for body in [r#"{"error":"invalid_grant"}"#, r#"{"error":"invalid_token"}"#, r#"{"error":"deleted_client"}"#] {
            for service in ["calendar", "gmail", "drive", "tasks"] {
                for status in [400, 401] {
                    let text = refusal(service, status, body).text("pt-BR");
                    assert_eq!(
                        text,
                        "reconecte o Google em Ajustes para liberar Gmail, Tarefas, Drive, Contatos e as respostas da Agenda"
                    );
                    assert!(text.starts_with("reconecte o Google"), "{text}");
                }
            }
        }
        assert!(refusal("calendar", 500, r#"{"error":"invalid_grant"}"#).text("pt-BR").contains("500"));
    }

    #[test]
    fn other_refusals_stay_bounded_and_never_echo_a_credential() {
        let body =
            format!(r#"{{"error":"invalid_request","access_token":"ya29.segredo","detail":"{}"}}"#, "x".repeat(400));
        let text = refusal("calendar", 400, &body).text("pt-BR");
        assert!(text.contains("calendar respondeu 400: "), "{text}");
        assert!(!text.contains("ya29.segredo"), "{text}");
        assert!(text.len() <= "google: calendar respondeu 400: ".len() + 200, "{text}");
    }

    #[test]
    fn other_refusals_keep_the_service_and_status() {
        let text = refusal("drive", 500, "boom").text("pt-BR");
        assert!(text.contains("drive respondeu 500: boom"), "{text}");
        assert!(refusal("tasks", 403, "SERVICE_DISABLED").text("pt-BR").contains("Google Cloud"));
    }

    #[test]
    fn a_disabled_api_names_the_console_page_that_enables_it() {
        let body = r#"{"error":{"code":403,"status":"PERMISSION_DENIED","errors":[{"reason":"accessNotConfigured"}],
            "details":[{"reason":"SERVICE_DISABLED","metadata":{"activationUrl":"https://console.developers.google.com/apis/api/gmail.googleapis.com/overview?project=123"}}]}}"#;
        let text = refusal("gmail", 403, body).text("pt-BR");
        assert!(
            text.ends_with("https://console.developers.google.com/apis/api/gmail.googleapis.com/overview?project=123"),
            "{text}"
        );
        assert_eq!(activation_url(r#""x":"https://evil.example/console.cloud.google.com""#), None);
    }

    #[test]
    fn only_url_safe_ids_reach_a_url() {
        assert!(valid_id("18c2f1a9b3d4e5f6") && valid_id("MTIzNDU2Nzg5_-x"));
        assert!(!valid_id("") && !valid_id("../labels") && !valid_id("a b") && !valid_id("a?b=c"));
        assert!(!valid_id(&"a".repeat(201)));
    }
}
