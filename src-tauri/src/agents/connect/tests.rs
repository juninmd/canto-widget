use std::path::Path;

use serde_json::{json, Value};

use super::command::{line, status_line};
use super::*;
use crate::agents::note::Event;

const PROGRAM: &str = "/opt/Canto/canto-widget";

fn account(tool: Tool, name: &str) -> Account {
    let stamp = format!("canto-connect-{name}-{}-{}", std::process::id(), crate::model::now_ms());
    let folder = std::env::temp_dir().join(stamp);
    std::fs::create_dir_all(&folder).unwrap();
    let id = format!("id-{name}");
    Account { id, tool, name: name.into(), folder, url: String::new(), key: String::new(), on: true }
}

fn json_of(a: &Account) -> Value {
    serde_json::from_str(&std::fs::read_to_string(target(a).unwrap()).unwrap()).unwrap()
}

fn put(a: &Account, v: &Value) {
    std::fs::write(target(a).unwrap(), serde_json::to_string_pretty(v).unwrap()).unwrap();
}

#[test]
fn what_the_person_had_comes_back_exactly_after_connecting_and_leaving() {
    let mine = json!({
        "model": "x",
        "hooks": { "Stop": [{ "hooks": [{ "type": "command", "command": "notify-send fim" }] }], "PreToolUse": [] },
        "permissions": { "allow": ["Bash(ls)"] },
    });
    let a = account(Tool::Claude, "roundtrip");
    put(&a, &mine);
    let before = std::fs::read_to_string(target(&a).unwrap()).unwrap();
    apply(&a, Path::new(PROGRAM)).unwrap();
    let on = json_of(&a);
    assert_eq!(on["hooks"]["Stop"][0], mine["hooks"]["Stop"][0]);
    assert_eq!(on["hooks"]["Stop"][1]["hooks"][0]["args"], json!(["--agent-note", "id-roundtrip", "done"]));
    assert_eq!(on["hooks"]["Notification"][0]["matcher"], "permission_prompt|elicitation_dialog");
    let once = std::fs::read_to_string(target(&a).unwrap()).unwrap();
    apply(&a, Path::new(PROGRAM)).unwrap();
    assert_eq!(std::fs::read_to_string(target(&a).unwrap()).unwrap(), once, "twice is the same as once");
    remove(&a).unwrap();
    assert_eq!(std::fs::read_to_string(target(&a).unwrap()).unwrap(), before);
}

#[test]
fn a_file_that_does_not_parse_is_left_untouched() {
    for text in ["{ // comentario\n }", "[]", "{"] {
        let a = account(Tool::Claude, "broken");
        std::fs::write(target(&a).unwrap(), text).unwrap();
        assert!(apply(&a, Path::new(PROGRAM)).is_err());
        assert!(remove(&a).is_err());
        assert_eq!(std::fs::read_to_string(target(&a).unwrap()).unwrap(), text);
    }
}

#[test]
fn a_status_line_of_the_person_is_never_replaced() {
    let a = account(Tool::Claude, "status");
    put(&a, &json!({ "statusLine": { "type": "command", "command": "~/minha.sh" } }));
    apply(&a, Path::new(PROGRAM)).unwrap();
    assert!(own_status_line(&a));
    remove(&a).unwrap();
    assert_eq!(json_of(&a)["statusLine"]["command"], "~/minha.sh");

    let b = account(Tool::Claude, "status-ours");
    apply(&b, Path::new(PROGRAM)).unwrap();
    assert!(!own_status_line(&b));
    apply(&Account { on: false, ..b.clone() }, Path::new(PROGRAM)).unwrap();
    let quiet = json_of(&b);
    assert!(quiet.get("hooks").is_none() && quiet.get("statusLine").is_some(), "quiet, and the usage still comes");
}

#[test]
fn two_accounts_in_one_file_do_not_touch_each_other_and_a_moved_program_is_followed() {
    let a = account(Tool::Codex, "um");
    let b = Account { id: "id-dois".into(), ..a.clone() };
    apply(&a, Path::new(PROGRAM)).unwrap();
    apply(&b, Path::new(PROGRAM)).unwrap();
    remove(&a).unwrap();
    let text = std::fs::read_to_string(target(&b).unwrap()).unwrap();
    assert!(text.contains("id-dois") && !text.contains("id-um"));

    repair(&b, Path::new("/novo/canto-widget")).unwrap();
    let text = std::fs::read_to_string(target(&b).unwrap()).unwrap();
    assert!(text.contains("/novo/canto-widget") && !text.contains(PROGRAM));
    repair(&a, Path::new("/novo/canto-widget")).unwrap();
    assert!(!std::fs::read_to_string(target(&a).unwrap()).unwrap().contains("id-um"), "taken out by hand stays out");
}

#[test]
fn antigravity_keeps_the_groups_of_others() {
    let a = account(Tool::Antigravity, "agy");
    put(&a, &json!({ "lint": { "Stop": [{ "type": "command", "command": "x" }] } }));
    apply(&a, Path::new(PROGRAM)).unwrap();
    let command = json_of(&a)["canto"]["Stop"][0]["command"].as_str().unwrap().to_string();
    assert!(command.ends_with("--agent-note id-agy done json"), "{command}");
    remove(&a).unwrap();
    assert_eq!(json_of(&a), json!({ "lint": { "Stop": [{ "type": "command", "command": "x" }] } }));
}

#[test]
fn the_opencode_plugin_only_replaces_itself() {
    let a = account(Tool::Opencode, "oc");
    apply(&a, Path::new(r#"/tmp/com "aspas"/canto"#)).unwrap();
    let text = std::fs::read_to_string(target(&a).unwrap()).unwrap();
    assert!(
        text.contains(r#"const PROGRAM = "/tmp/com \"aspas\"/canto";"#) && text.contains(r#"const ACCOUNT = "id-oc";"#)
    );
    remove(&a).unwrap();
    assert!(!target(&a).unwrap().exists());
    std::fs::write(target(&a).unwrap(), "export default {}").unwrap();
    assert!(apply(&a, Path::new(PROGRAM)).is_err());
    remove(&a).unwrap();
    assert!(target(&a).unwrap().exists());
}

#[cfg(unix)]
#[test]
fn a_linked_file_stays_a_link_with_the_same_access() {
    use std::os::unix::fs::PermissionsExt;
    let a = account(Tool::Claude, "link");
    let real = a.folder.join("dotfiles.json");
    std::fs::write(&real, "{}").unwrap();
    std::fs::set_permissions(&real, PermissionsExt::from_mode(0o640)).unwrap();
    std::os::unix::fs::symlink(&real, target(&a).unwrap()).unwrap();
    apply(&a, Path::new(PROGRAM)).unwrap();
    assert!(target(&a).unwrap().is_symlink());
    assert!(std::fs::read_to_string(&real).unwrap().contains("--agent-note"));
    assert_eq!(std::fs::metadata(&real).unwrap().permissions().mode() & 0o777, 0o640);
}

#[test]
fn each_shell_gets_a_line_it_reads_as_one_program() {
    let unix = |p: &str| line(Path::new(p), "i", Event::Done, false);
    assert_eq!(unix("/opt/canto"), "/opt/canto --agent-note i done");
    assert_eq!(unix("/home/d'ana/Meu Canto"), r"'/home/d'\''ana/Meu Canto' --agent-note i done");
    let windows = r"C:\Users\Ana\AppData\Local\Canto\canto-widget.exe";
    assert_eq!(line(Path::new(windows), "i", Event::Done, true), format!("\"{windows}\" --agent-note i done"));
    assert_eq!(
        status_line(Path::new(windows), "i", true),
        "C:/Users/Ana/AppData/Local/Canto/canto-widget.exe --agent-note i status"
    );
    #[cfg(not(windows))]
    assert_eq!(
        status_line(Path::new(r"C:\Users\Ana Maria\canto.exe"), "i", true),
        "powershell -NoProfile -Command \"& 'C:/Users/Ana Maria/canto.exe' --agent-note i status\""
    );
}
