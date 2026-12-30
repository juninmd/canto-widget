use super::*;
use serde_json::json;

fn cred(id: &str, secret: &str, read_only: bool) -> Cred {
    Cred { id: id.into(), name: id.into(), token_hash: hash_token(secret), read_only }
}

#[test]
fn each_token_identifies_its_own_agent() {
    let all = [cred("default", "a", false), cred("claude", "b", true)];
    assert_eq!(identify(&all, &hash_token("b")).unwrap().id, "claude");
    assert_eq!(identify(&all, &hash_token("a")).unwrap().id, "default");
    assert!(identify(&all, &hash_token("c")).is_none());
    let unset = Cred { token_hash: String::new(), ..cred("x", "x", false) };
    assert!(identify(&[unset], "").is_none(), "a cred with no token never matches");
}

#[test]
fn a_read_only_holder_never_gets_writes_whatever_the_switches_say() {
    let perms = crate::mcp::Perms {
        tasks_write: true,
        notes_write: true,
        notify_write: true,
        actions_write: true,
        routines_run: true,
        ..Default::default()
    };
    let ro = perms.for_cred(&cred("a", "x", true));
    assert!(
        !ro.tasks_write && !ro.notes_write && !ro.notify_write && !ro.actions_write && !ro.routines_run && ro.tasks
    );
    let rw = perms.for_cred(&cred("a", "x", false));
    assert!(rw.tasks_write && rw.notes_write && rw.notify_write && rw.actions_write && rw.routines_run);
}

#[test]
fn outcomes_tell_ok_blocked_and_failed_apart() {
    let ok = json!({"result":{"content":[{"type":"text","text":"{}"}],"isError":false}});
    let off = json!({"result":{"content":[{"type":"text","text":"`create_task` is switched off in Canto (Settings)."}],"isError":true}});
    let bad = json!({"result":{"content":[{"type":"text","text":"boom"}],"isError":true}});
    let proto = json!({"error":{"code":-32602,"message":"unknown tool"}});
    assert_eq!([&ok, &off, &bad, &proto].map(outcome_of), ["ok", "blocked", "error", "error"]);
}

#[test]
fn names_are_trimmed_squeezed_and_bounded() {
    assert_eq!(clean_name("  Claude   Code ").unwrap(), "Claude Code");
    assert!(clean_name("   ").is_err());
    assert!(clean_name(&"x".repeat(41)).is_err());
}

#[test]
fn ids_are_short_and_distinct() {
    let (a, b) = (new_id(), new_id());
    assert_eq!(a.len(), 8);
    assert_ne!(a, b);
}
