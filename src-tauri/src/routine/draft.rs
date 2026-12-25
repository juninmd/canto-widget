//! What the routine form sends, checked before anything is written.
use std::collections::HashSet;

use serde::Deserialize;

use super::actions::{Action, Method, Webhook};
use super::{set_extended_repeat, set_schedule};
use crate::commands::new_id;
use crate::error::{AppError, Result};
use crate::lang::tr;
use crate::model::{ExtendedRepeat, Repeat, Subtask, Task};
use crate::web_url::parse_web_url;

pub const MAX_STEPS: usize = 40;
const MAX_TITLE: usize = 300;
const MAX_BODY: usize = 16 * 1024;
const MAX_SHORT: usize = 2048;

/// `id` is missing for a step typed now; a kept id keeps today's check mark on it.
#[derive(Clone, Default, Deserialize)]
pub struct Step {
    #[serde(default)]
    pub id: Option<String>,
    pub title: String,
    /// Kept apart from the vault, in `actions::Book`; taken out before the draft gets here.
    #[serde(default)]
    pub action: Option<ActionDraft>,
}

/// The routine as the form sends it: exactly one of the two rules.
#[derive(Clone, Default, Deserialize)]
pub struct Draft {
    pub title: String,
    #[serde(default)]
    pub time: Option<String>,
    #[serde(default)]
    pub repeat: Option<Repeat>,
    #[serde(default)]
    pub extended_repeat: Option<ExtendedRepeat>,
    pub steps: Vec<Step>,
}

/// What the form sends. `None` in a webhook means "keep what is saved": address and secret never go back to it.
#[derive(Clone, Deserialize)]
#[serde(tag = "kind", rename_all = "snake_case")]
pub enum ActionDraft {
    Page { url: String },
    Program { path: String, args: String },
    Webhook { method: Method, url: Option<String>, body: String, header: String, secret: Option<String> },
}

pub fn invalid<T>(pt: &'static str, en: &'static str) -> Result<T> {
    Err(AppError::Config(tr(pt, en).into()))
}

fn clean(raw: &str) -> Option<String> {
    let text = raw.trim();
    (!text.is_empty() && text.chars().count() <= MAX_TITLE).then(|| text.to_string())
}

/// Writes the draft on `t`, keeping what was already checked. Validates everything before the vault changes.
pub fn apply(t: &mut Task, draft: &Draft, now: i64) -> Result<()> {
    let Some(title) = clean(&draft.title) else {
        return invalid(
            "a rotina precisa de um nome de até 300 letras",
            "the routine needs a name of up to 300 letters",
        );
    };
    if draft.repeat.is_some() == draft.extended_repeat.is_some() {
        return invalid("escolha em quais dias a rotina se repete", "pick the days the routine repeats on");
    }
    if draft.steps.len() > MAX_STEPS {
        return invalid("uma rotina tem no máximo 40 passos", "a routine has at most 40 steps");
    }
    let mut steps = Vec::with_capacity(draft.steps.len());
    for step in &draft.steps {
        let Some(title) = clean(&step.title) else {
            return invalid("cada passo precisa de um texto de até 300 letras", "each step needs up to 300 letters");
        };
        let kept = t.subtasks.iter().find(|s| Some(&s.id) == step.id.as_ref());
        // A step added through another instance keeps its id, so the same step has one id on every day.
        let id = step.id.clone().filter(|id| !id.is_empty()).unwrap_or_else(new_id);
        steps.push(Subtask { id, title, done: kept.is_some_and(|s| s.done) });
    }
    t.extended_repeat = None;
    set_schedule(t, draft.time.clone(), draft.repeat, now)?;
    if draft.extended_repeat.is_some() {
        set_extended_repeat(t, draft.extended_repeat.clone(), now)?;
    }
    t.title = title;
    t.subtasks = steps;
    Ok(())
}

/// Spaces split, double quotes group. Backslashes stay as typed: Windows paths are full of them.
pub fn split_args(raw: &str) -> Result<Vec<String>> {
    let (mut out, mut current, mut quoted, mut started) = (Vec::new(), String::new(), false, false);
    for c in raw.chars() {
        match c {
            '"' => (quoted, started) = (!quoted, true),
            c if c.is_whitespace() && !quoted => {
                if std::mem::take(&mut started) {
                    out.push(std::mem::take(&mut current));
                }
            }
            c => {
                current.push(c);
                started = true;
            }
        }
    }
    if quoted {
        return invalid("falta fechar as aspas nos argumentos", "a quote is left open in the arguments");
    }
    if started {
        out.push(current);
    }
    Ok(out)
}

/// `https://` is assumed when nothing was typed before the host.
fn web_address(raw: &str) -> Result<String> {
    let raw = raw.trim();
    let full = if raw.contains("://") { raw.to_string() } else { format!("https://{raw}") };
    Ok(parse_web_url(&full)?.into())
}

fn origin(url: &str) -> Option<url::Origin> {
    url::Url::parse(url).ok().map(|u| u.origin())
}

/// They frame the request itself; `reqwest` writes them.
const RESERVED_HEADERS: [&str; 4] = ["host", "content-length", "transfer-encoding", "connection"];

fn webhook(
    old: Option<&Webhook>,
    draft: Webhook,
    new_url: Option<String>,
    new_secret: Option<String>,
) -> Result<Action> {
    let url = match (new_url.filter(|u| !u.trim().is_empty()), old) {
        (Some(url), _) => web_address(&url)?,
        (None, Some(old)) => old.url.clone(),
        (None, None) => return invalid("o webhook precisa de um endereço", "the webhook needs an address"),
    };
    let header = draft.header.trim().to_string();
    let moved = |old: &Webhook, url: &str, header: &str| {
        origin(&old.url) != origin(url) || !old.header.eq_ignore_ascii_case(header)
    };
    let secret = match (new_secret, old) {
        (Some(secret), _) => secret.trim().to_string(),
        // A saved secret only goes back to the same scheme, host and port, in the same header.
        (None, Some(old)) if !old.secret.is_empty() && moved(old, &url, &header) => {
            return invalid(
                "o endereço ou o cabeçalho mudou: digite o segredo de novo",
                "the address or the header changed: type the secret again",
            )
        }
        (None, old) => old.map(|o| o.secret.clone()).unwrap_or_default(),
    };
    let valid_header = reqwest::header::HeaderName::from_bytes(header.as_bytes()).is_ok()
        && reqwest::header::HeaderValue::from_str(&secret).is_ok()
        && !RESERVED_HEADERS.contains(&header.to_ascii_lowercase().as_str());
    if header.is_empty() != secret.is_empty() || (!header.is_empty() && !valid_header) {
        return invalid("preencha o nome e o valor do cabeçalho", "fill in the header's name and value");
    }
    if draft.body.len() > MAX_BODY || header.len() > MAX_SHORT || secret.len() > MAX_SHORT {
        return invalid("o corpo do webhook passa de 16 KB", "the webhook body is over 16 KB");
    }
    Ok(Action::Webhook(Webhook { url, header, secret, ..draft }))
}

/// Validates a draft against what is saved for the same step. `known` holds the programs the person picked in the
/// system's dialog or saved before: the webview cannot name a program by itself.
pub fn resolve(draft: ActionDraft, old: Option<&Action>, known: &HashSet<String>) -> Result<Action> {
    match draft {
        ActionDraft::Page { url } => Ok(Action::Page { url: web_address(&url)? }),
        ActionDraft::Program { path, args } => {
            if !known.contains(&path) || args.len() > MAX_SHORT || args.contains('\0') {
                return invalid("escolha o programa pelo botão", "pick the program with the button");
            }
            split_args(&args)?;
            Ok(Action::Program { path, args: args.trim().into() })
        }
        ActionDraft::Webhook { method, url, body, header, secret } => {
            let old = old.and_then(|a| if let Action::Webhook(w) = a { Some(w) } else { None });
            webhook(old, Webhook { method, url: String::new(), body, header, secret: String::new() }, url, secret)
        }
    }
}

#[cfg(test)]
#[path = "draft_tests.rs"]
mod tests;
