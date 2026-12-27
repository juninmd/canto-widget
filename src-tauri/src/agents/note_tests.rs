use super::super::said::project;
use super::*;
use serde_json::json;

fn dir(name: &str) -> PathBuf {
    std::env::temp_dir().join(format!("canto-notes-{name}-{}-{}", std::process::id(), now_ms()))
}

const SECRET: &str = "o que a pessoa escreveu";

#[test]
fn a_note_keeps_the_folder_name_and_nothing_that_was_written() {
    let input = json!({
        "session_id": "s1", "cwd": "/home/ana/loja-web/", "prompt": SECRET, "transcript_path": "/x/conversa.jsonl",
        "last_assistant_message": SECRET,
    });
    let note = read("a", Event::Done, &input, 5).unwrap();
    assert_eq!((note.project.as_str(), note.session.as_str(), note.at), ("loja-web", "s1", 5));
    let saved = serde_json::to_string(&note).unwrap();
    assert!(!saved.contains(SECRET) && !saved.contains("conversa") && !saved.contains("ana"), "{saved}");
}

#[test]
fn every_tool_says_the_folder_its_own_way() {
    assert_eq!(project(r"C:\Users\Ana\api-pedidos"), "api-pedidos");
    assert_eq!(project("/"), "");
    let agy = json!({ "conversationId": "c", "workspacePaths": ["/p/docs"], "fullyIdle": true });
    assert_eq!(read("a", Event::Done, &agy, 1).unwrap().project, "docs");
    let halfway = json!({ "conversationId": "c", "fullyIdle": false });
    assert!(read("a", Event::Done, &halfway, 1).is_none(), "it stopped for a subtask");
    assert!(read("a", Event::Done, &Value::Null, 1).is_none());
}

#[test]
fn the_moment_the_plugin_says_is_taken_only_when_it_makes_sense() {
    let at = |said: i64| read("a", Event::Done, &json!({ "session_id": "s", "at": said }), 50_000).unwrap().at;
    assert_eq!((at(49_990), at(1), at(90_000)), (49_990, 50_000, 50_000));
}

#[test]
fn the_status_line_gives_the_two_windows_when_the_plan_has_them() {
    let input = json!({ "rate_limits": {
        "five_hour": { "used_percentage": 62.4, "resets_at": 1_800_000_000 },
        "seven_day": { "used_percentage": 38 },
    }});
    let meters = read("a", Event::Status, &input, 1).unwrap().meters;
    assert_eq!((meters[0].minutes, meters[0].used, meters[0].resets_at), (300, Some(62.4), 1_800_000_000_000));
    assert_eq!((meters[1].minutes, meters[1].used, meters[1].resets_at), (10_080, Some(38.0), 0));
    assert_eq!(status_line(&meters), "5h 62% · 7d 38%");
    assert!(read("a", Event::Status, &json!({ "session_id": "s" }), 1).unwrap().meters.is_empty());
}

#[test]
fn notes_are_taken_once_in_order_and_the_usage_stays() {
    let dir = dir("take");
    let note = |event, at| Note {
        account: "a".into(),
        event,
        session: "s".into(),
        project: "p".into(),
        at,
        meters: vec![Meter { minutes: 300, used: Some(10.0), ..Default::default() }],
    };
    for n in [note(Event::Done, 3), note(Event::Prompt, 1), note(Event::Status, 2), note(Event::Prompt, 4)] {
        leave(&dir, &n).unwrap();
    }
    std::fs::write(dir.join("lixo.json"), "{").unwrap();
    let ats: Vec<i64> = take(&dir).iter().map(|n| n.at).collect();
    assert_eq!(ats, [2, 3, 4], "a second prompt takes the place of the first");
    let left = take(&dir);
    assert_eq!((left.len(), left[0].event), (1, Event::Status));

    // Before the first answer of a session there are no numbers, and that must not wipe the last ones.
    leave(&dir, &Note { meters: Vec::new(), ..note(Event::Status, 9) }).unwrap();
    assert_eq!(take(&dir)[0].at, 2);
    forget(&dir, "a");
    assert!(take(&dir).is_empty() && take(&dir.join("nada")).is_empty());
}

#[test]
fn an_account_is_never_a_path() {
    assert!(valid("0b9c1f9e-1f7b-4a53-9d0e-0a2f5f0f1c11"));
    for bad in ["", "../x", "a/b", "a\\b", &"a".repeat(65)] {
        assert!(!valid(bad), "{bad}");
    }
    assert_eq!(Event::parse("waiting"), Some(Event::Waiting));
    assert_eq!(Event::parse("rm"), None);
}
