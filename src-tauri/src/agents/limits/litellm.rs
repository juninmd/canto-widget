//! The budget of a LiteLLM key, asked with the key itself: it only ever sees its own spending.
use std::io::Read;
use std::sync::OnceLock;
use std::time::Duration;

use serde::Deserialize;

use super::super::note::Meter;
use super::config;
use crate::error::{AppError, Result};

const MAX_BYTES: u64 = 1024 * 1024;

#[derive(Deserialize)]
struct Answer {
    info: Info,
}

#[derive(Deserialize)]
struct Info {
    #[serde(default)]
    spend: f64,
    max_budget: Option<f64>,
    budget_reset_at: Option<String>,
}

/// The key goes in every request, so plain HTTP is only taken when it doesn't leave this computer.
pub fn address(raw: &str) -> Result<String> {
    let url = crate::web_url::parse_web_url(raw.trim())?;
    let here = match url.host() {
        Some(url::Host::Domain(d)) => d.eq_ignore_ascii_case("localhost"),
        Some(url::Host::Ipv4(ip)) => ip.is_loopback(),
        Some(url::Host::Ipv6(ip)) => ip.is_loopback(),
        None => false,
    };
    if url.scheme() != "https" && !here {
        return Err(config(
            "use um endereço https://, porque a chave vai junto",
            "use an https:// address, because the key goes along",
        ));
    }
    let base = url.as_str().split(['?', '#']).next().unwrap_or_default().trim_end_matches('/');
    // What people copy is the address OpenCode uses, which ends in /v1.
    Ok(base.strip_suffix("/v1").unwrap_or(base).to_string())
}

pub(super) fn meter(body: &[u8]) -> Result<Meter> {
    let odd = |_| config("a resposta não é a de um LiteLLM", "the answer is not a LiteLLM one");
    let info = serde_json::from_slice::<Answer>(body).map_err(odd)?.info;
    let budget = info.max_budget.filter(|b| *b > 0.0);
    let reset = info.budget_reset_at.and_then(|t| chrono::DateTime::parse_from_rfc3339(&t).ok());
    Ok(Meter {
        used: budget.map(|b| (info.spend / b * 100.0).clamp(0.0, 100.0) as f32),
        resets_at: reset.map_or(0, |t| t.timestamp_millis()),
        spent: Some(info.spend),
        budget,
        ..Default::default()
    })
}

pub fn read(base: &str, key: &str) -> Result<Vec<Meter>> {
    static CLIENT: OnceLock<reqwest::blocking::Client> = OnceLock::new();
    let net = |e| AppError::Config(crate::error::net_text(e));
    // No redirects: the key would follow them.
    let client = crate::net::shared(&CLIENT, || {
        crate::net::client_builder()
            .user_agent("canto-widget")
            .redirect(reqwest::redirect::Policy::none())
            .timeout(Duration::from_secs(20))
            .build()
    })
    .map_err(net)?;
    let res = client.get(format!("{base}/key/info")).bearer_auth(key).send().map_err(net)?;
    let status = res.status();
    if matches!(status.as_u16(), 401 | 403) {
        return Err(config("o LiteLLM recusou a chave", "LiteLLM refused the key"));
    }
    if !status.is_success() {
        let said = crate::lang::tr("o LiteLLM respondeu", "LiteLLM answered");
        return Err(AppError::Config(format!("{said} {status}")));
    }
    let mut body = Vec::new();
    res.take(MAX_BYTES).read_to_end(&mut body)?;
    Ok(vec![meter(&body)?])
}
