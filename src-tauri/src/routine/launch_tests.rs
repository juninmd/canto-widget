use std::io::Write;
use std::net::TcpListener;

use super::*;

/// Answers one request with `reply` and returns what it received.
fn server(reply: &'static str) -> (String, std::thread::JoinHandle<String>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}/gancho", listener.local_addr().unwrap());
    let seen = std::thread::spawn(move || {
        let (mut stream, _) = listener.accept().unwrap();
        stream.set_read_timeout(Some(Duration::from_millis(300))).unwrap();
        let mut raw = Vec::new();
        let _ = stream.read_to_end(&mut raw);
        let _ = stream.write_all(reply.as_bytes());
        String::from_utf8_lossy(&raw).into_owned()
    });
    (url, seen)
}

fn hook(url: String) -> Webhook {
    Webhook {
        method: Method::Post,
        url,
        body: r#"{"texto":"bom dia"}"#.into(),
        header: "X-Token".into(),
        secret: "s3gredo".into(),
    }
}

#[test]
fn a_webhook_sends_method_body_and_header_and_shows_the_answer() {
    let (url, seen) = server("HTTP/1.1 200 OK\r\nContent-Length: 14\r\nConnection: close\r\n\r\ndeploy\n  feito");
    assert_eq!(call(&hook(url), WEBHOOK_TIMEOUT), Ok("HTTP 200 · deploy feito".into()));
    let seen = seen.join().unwrap().to_lowercase();
    assert!(seen.starts_with("post /gancho") && seen.contains("x-token: s3gredo"), "{seen}");
    assert!(seen.contains("content-type: application/json") && seen.contains(r#"{"texto":"bom dia"}"#));
}

#[test]
fn an_error_status_and_a_redirect_are_failures_and_the_redirect_is_not_followed() {
    let (url, _seen) = server("HTTP/1.1 500 Oops\r\nContent-Length: 4\r\nConnection: close\r\n\r\nerro");
    assert_eq!(call(&hook(url), WEBHOOK_TIMEOUT), Err("HTTP 500 · erro".into()));
    let (url, _seen) =
        server("HTTP/1.1 302 Found\r\nLocation: http://127.0.0.1:9/\r\nContent-Length: 0\r\nConnection: close\r\n\r\n");
    assert_eq!(call(&hook(url), WEBHOOK_TIMEOUT), Err("HTTP 302".into()));
}

#[test]
fn a_server_that_never_answers_or_is_not_there_fails_without_showing_the_address() {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!("http://{}/segredo", listener.local_addr().unwrap());
    let slow = call(&hook(url.clone()), Duration::from_millis(200)).unwrap_err();
    drop(listener);
    let gone = call(&hook(url), WEBHOOK_TIMEOUT).unwrap_err();
    assert!(!slow.contains("segredo") && !gone.contains("segredo"), "{slow} {gone}");
}

#[test]
fn a_reply_that_echoes_the_address_or_the_secret_is_shown_without_them() {
    let reply = "HTTP/1.1 404 Not Found\r\nConnection: close\r\n\r\nCannot POST /deploy/tok3n-abc?key=ch4ve-1 with Bearer s3gredo in deploy";
    let (url, _seen) = server(reply);
    let hook =
        Webhook { secret: "Bearer s3gredo".into(), ..hook(url.replace("gancho", "deploy/tok3n-abc?key=ch4ve-1")) };
    let shown = call(&hook, WEBHOOK_TIMEOUT).unwrap_err();
    assert!(shown.starts_with("HTTP 404 · Cannot POST"), "{shown}");
    assert!(shown.ends_with("in deploy"), "a plain word is not a secret: {shown}");
    assert!(["tok3n", "ch4ve", "s3gredo"].iter().all(|s| !shown.contains(s)), "{shown}");
}

#[cfg(desktop)]
#[test]
fn each_system_opens_its_own_kind_of_program() {
    let args = ["a b".to_string()];
    let (program, all) = command("macos", "/Applications/Slack.app", &args);
    assert_eq!(
        (program.as_str(), all),
        ("/usr/bin/open", ["-a", "/Applications/Slack.app", "--args", "a b"].map(String::from).to_vec())
    );
    assert_eq!(command("linux", "/usr/share/applications/slack.desktop", &[]).0, "gio");
    assert_eq!(command("windows", r"C:\code.exe", &args), (r"C:\code.exe".to_string(), args.to_vec()));
}

#[cfg(unix)]
#[test]
fn a_program_gets_its_arguments_untouched_by_any_shell() {
    let out = std::env::temp_dir().join(format!("canto-rotina-{}", std::process::id()));
    let script = out.with_extension("sh");
    std::fs::write(&script, format!("#!/bin/sh\nprintf '%s|' \"$@\" > {}\n", out.display())).unwrap();
    use std::os::unix::fs::PermissionsExt;
    std::fs::set_permissions(&script, std::fs::Permissions::from_mode(0o755)).unwrap();
    assert!(perform(&Action::Program { path: script.display().to_string(), args: r#"$(id) "a; b" *"#.into() }).is_ok());
    assert_eq!(std::fs::read_to_string(&out).unwrap(), "$(id)|a; b|*|");
    let _ = (std::fs::remove_file(&out), std::fs::remove_file(&script));
}

#[cfg(unix)]
#[test]
fn a_missing_program_and_one_that_dies_at_once_are_failures() {
    let run = |path: &str| perform(&Action::Program { path: path.into(), args: String::new() });
    assert!(run("/canto/nao/existe").is_err());
    let dead = ["/bin/false", "/usr/bin/false"].into_iter().find(|p| std::path::Path::new(p).exists()).unwrap();
    assert!(run(dead).unwrap_err().ends_with('1'));
}
