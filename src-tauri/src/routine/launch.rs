//! Does one action and says how it went, in one short line the card shows.
use std::io::Read;
use std::sync::OnceLock;
use std::time::Duration;

use super::actions::{Action, Method, Webhook};
#[cfg(desktop)]
use super::draft::split_args;
use crate::lang::tr;

const WEBHOOK_TIMEOUT: Duration = Duration::from_secs(15);
const MAX_REPLY: u64 = 4096;
const REPLY_CHARS: usize = 120;

/// `Ok` and `Err` both carry what to show.
pub type Outcome = Result<String, String>;

pub fn perform(action: &Action) -> Outcome {
    match action {
        Action::Page { url } => tauri_plugin_opener::open_url(url, None::<&str>)
            .map(|_| tr("página aberta", "page opened").to_string())
            .map_err(|e| e.to_string()),
        Action::Program { path, args } => program(path, args),
        Action::Webhook(hook) => call(hook, WEBHOOK_TIMEOUT),
    }
}

#[cfg(mobile)]
fn program(_path: &str, _args: &str) -> Outcome {
    Err(tr("programas só abrem no computador", "programs only open on a computer").into())
}

/// The program and its arguments as the OS wants them; never a shell, so nothing in an argument is interpreted.
#[cfg(desktop)]
pub fn command(os: &str, path: &str, args: &[String]) -> (String, Vec<String>) {
    let ends = |ext: &str| path.to_lowercase().trim_end_matches('/').ends_with(ext);
    let own = |first: &[&str]| first.iter().map(|s| (*s).to_string()).collect::<Vec<_>>();
    match os {
        "macos" if ends(".app") => {
            let mut all = own(&["-a", path]);
            if !args.is_empty() {
                all.push("--args".into());
                all.extend(args.iter().cloned());
            }
            ("/usr/bin/open".into(), all)
        }
        "linux" if ends(".desktop") => ("gio".into(), [own(&["launch", path]), args.to_vec()].concat()),
        _ => (path.to_string(), args.to_vec()),
    }
}

#[cfg(desktop)]
fn program(path: &str, args: &str) -> Outcome {
    let args = split_args(args).map_err(|e| e.to_string())?;
    let file = std::path::Path::new(path);
    if !file.exists() {
        return Err(tr("programa não encontrado neste computador", "program not found on this computer").into());
    }
    let opened = || Ok(tr("programa aberto", "program opened").to_string());
    // Shortcuts, Store apps and programs that ask for elevation only start through the Windows shell API.
    if cfg!(windows) && args.is_empty() {
        return tauri_plugin_opener::open_path(file, None::<&str>).map_err(|e| e.to_string()).and_then(|_| opened());
    }
    if cfg!(windows) && path.to_lowercase().ends_with(".lnk") {
        let (pt, en) =
            ("um atalho não recebe argumentos: escolha o .exe", "a shortcut takes no arguments: pick the .exe");
        return Err(tr(pt, en).into());
    }
    let (program, args) = command(std::env::consts::OS, path, &args);
    let mut cmd = std::process::Command::new(program);
    cmd.args(args).stdin(std::process::Stdio::null()).stdout(std::process::Stdio::null());
    cmd.stderr(std::process::Stdio::null());
    if let Some(dir) = file.parent().filter(|d| d.is_dir()) {
        cmd.current_dir(dir);
    }
    let mut child = cmd.spawn().map_err(|e| e.to_string())?;
    // One that dies at once did not open; a launcher that hands over and leaves with 0 did.
    for _ in 0..10 {
        match child.try_wait() {
            Ok(Some(status)) if !status.success() => {
                let code = status.code().map(|c| c.to_string()).unwrap_or_else(|| "?".into());
                return Err(format!("{} {code}", tr("o programa fechou com o erro", "the program closed with error")));
            }
            Ok(Some(_)) => return opened(),
            _ => std::thread::sleep(Duration::from_millis(60)),
        }
    }
    std::thread::spawn(move || {
        let _ = child.wait();
    });
    opened()
}

/// Redirects are refused, not followed: the secret goes to the address the person typed and nowhere else.
fn client() -> reqwest::Result<reqwest::blocking::Client> {
    static CLIENT: OnceLock<reqwest::blocking::Client> = OnceLock::new();
    crate::net::shared(&CLIENT, || {
        crate::net::client_builder().user_agent("canto-widget").redirect(reqwest::redirect::Policy::none()).build()
    })
}

/// Many servers echo the path ("Cannot POST /hooks/<token>") or the header they refused.
fn redacted(mut text: String, hook: &Webhook) -> String {
    let url = url::Url::parse(&hook.url).ok();
    let (path, query) = url.as_ref().map(|u| (u.path(), u.query().unwrap_or_default())).unwrap_or_default();
    // "deploy" in an address is a word the reply may well use, not a token.
    let word = |s: &&str| s.len() <= 12 && s.bytes().all(|b| b.is_ascii_lowercase());
    let mut needles: Vec<&str> = vec![&hook.url, &hook.secret, path];
    needles.extend(path.split('/').chain(query.split(['&', '='])).filter(|s| !word(s)));
    needles.extend(hook.secret.split_whitespace());
    needles.sort_by_key(|n| std::cmp::Reverse(n.len()));
    for needle in needles.into_iter().filter(|n| n.len() >= 6) {
        text = text.replace(needle, "…");
    }
    text
}

fn first_line(reply: impl Read, hook: &Webhook) -> String {
    let mut raw = Vec::new();
    let _ = reply.take(MAX_REPLY).read_to_end(&mut raw);
    let flat = String::from_utf8_lossy(&raw).split_whitespace().collect::<Vec<_>>().join(" ");
    redacted(flat, hook).chars().filter(|c| !c.is_control()).take(REPLY_CHARS).collect()
}

pub fn call(hook: &Webhook, timeout: Duration) -> Outcome {
    let method = match hook.method {
        Method::Get => reqwest::Method::GET,
        Method::Post => reqwest::Method::POST,
        Method::Put => reqwest::Method::PUT,
        Method::Patch => reqwest::Method::PATCH,
        Method::Delete => reqwest::Method::DELETE,
    };
    let mut request = client().map_err(crate::error::net_text)?.request(method, &hook.url).timeout(timeout);
    if !hook.header.is_empty() {
        request = request.header(&hook.header, &hook.secret);
    }
    if !hook.body.is_empty() && hook.method != Method::Get {
        let json = serde_json::from_str::<serde::de::IgnoredAny>(&hook.body).is_ok();
        let kind = if json { "application/json" } else { "text/plain; charset=utf-8" };
        request = request.header("Content-Type", kind).body(hook.body.clone());
    }
    let reply = request.send().map_err(|e| {
        if e.is_timeout() {
            return tr("o servidor não respondeu a tempo", "the server did not answer in time").into();
        }
        if e.is_connect() {
            return tr("não foi possível conectar ao servidor", "could not connect to the server").into();
        }
        crate::error::net_text(e)
    })?;
    let status = reply.status();
    let text = [format!("HTTP {}", status.as_u16()), first_line(reply, hook)];
    let shown = text.iter().filter(|s| !s.is_empty()).cloned().collect::<Vec<_>>().join(" · ");
    if status.is_success() {
        Ok(shown)
    } else {
        Err(shown)
    }
}

#[cfg(test)]
#[path = "launch_tests.rs"]
mod tests;
