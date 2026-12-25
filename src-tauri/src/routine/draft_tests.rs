use super::*;

fn hook(url: Option<&str>, header: &str, secret: Option<&str>) -> ActionDraft {
    ActionDraft::Webhook {
        method: Method::Post,
        url: url.map(String::from),
        body: "{}".into(),
        header: header.into(),
        secret: secret.map(String::from),
    }
}

fn saved(d: ActionDraft, old: Option<&Action>) -> Result<Action> {
    resolve(d, old, &HashSet::new())
}

#[test]
fn a_page_gets_https_when_missing_and_only_web_addresses_pass() {
    let page = |url: &str| saved(ActionDraft::Page { url: url.into() }, None);
    assert_eq!(page(" github.com/pulls ").unwrap(), Action::Page { url: "https://github.com/pulls".into() });
    assert_eq!(page("http://casa.local:8123").unwrap(), Action::Page { url: "http://casa.local:8123/".into() });
    for bad in ["", "file:///etc/passwd", "javascript:alert(1)", "https://a@b.example", "duas palavras"] {
        assert!(page(bad).is_err(), "accepted {bad:?}");
    }
}

#[test]
fn a_program_the_person_never_picked_is_refused() {
    let draft = |args: &str| ActionDraft::Program { path: "/usr/bin/code".into(), args: args.into() };
    assert!(resolve(draft(""), None, &HashSet::new()).is_err());
    let known = HashSet::from(["/usr/bin/code".to_string()]);
    assert!(resolve(draft(" --new-window "), None, &known).is_ok());
    assert!(resolve(draft("\"aberto"), None, &known).is_err());
}

#[test]
fn arguments_split_on_spaces_and_quotes_keep_windows_paths_whole() {
    let args = split_args(r#"--dir "C:\Meus Projetos\canto" -n ""  x"#).unwrap();
    assert_eq!(args, ["--dir", r"C:\Meus Projetos\canto", "-n", "", "x"]);
    assert!(split_args("  ").unwrap().is_empty());
}

#[test]
fn a_webhook_keeps_its_address_and_secret_when_the_form_leaves_them_out() {
    let old = saved(hook(Some("https://ci.example/build"), "Authorization", Some("Bearer s3gredo")), None).unwrap();
    assert_eq!(saved(hook(None, "Authorization", None), Some(&old)).unwrap(), old);
    assert!(saved(hook(None, "", None), None).is_err(), "a new webhook needs an address");
}

#[test]
fn a_saved_secret_only_goes_back_to_the_same_server_in_the_same_header() {
    let old = saved(hook(Some("ci.example/build"), "X-Token", Some("s3gredo")), None).unwrap();
    assert!(matches!(&old, Action::Webhook(w) if w.url == "https://ci.example/build"), "https is assumed");
    assert!(saved(hook(Some("https://ci.example/outro"), "x-token", None), Some(&old)).is_ok());
    let elsewhere = ["https://evil.example/", "http://ci.example/build", "https://ci.example:8443/build"];
    for url in elsewhere {
        assert!(saved(hook(Some(url), "X-Token", None), Some(&old)).is_err(), "sent the secret to {url}");
        assert!(saved(hook(Some(url), "X-Token", Some("novo")), Some(&old)).is_ok());
    }
    assert!(saved(hook(None, "Title", None), Some(&old)).is_err(), "another header may publish it");
}

#[test]
fn a_header_needs_a_name_and_a_value_that_http_accepts() {
    let url = Some("https://ci.example/");
    for (header, secret) in
        [("X-Token", None), ("", Some("s")), ("tem espaço", Some("s")), ("Host", Some("x")), ("X-Token", Some("a\nb"))]
    {
        assert!(saved(hook(url, header, secret), None).is_err(), "accepted {header:?} {secret:?}");
    }
}

#[test]
fn what_the_webview_and_the_logs_see_never_carries_the_address_or_the_secret() {
    let old = saved(hook(Some("https://hooks.example/T00/segredo-na-url"), "X-Token", Some("s3gredo")), None).unwrap();
    let shown = format!("{old:?} {}", serde_json::to_string(&old.view()).unwrap());
    assert!(shown.contains("hooks.example"));
    assert!(!shown.contains("s3gredo") && !shown.contains("segredo-na-url"), "{shown}");
}
