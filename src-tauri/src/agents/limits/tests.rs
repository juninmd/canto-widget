use super::*;
use serde_json::json;

const NOW: i64 = 1_000 * MIN;

#[test]
fn each_tool_is_asked_on_time_and_after_an_answer_ends() {
    assert!(due(Tool::Codex, 0, 0, NOW));
    assert!(!due(Tool::Codex, NOW - 4 * MIN, 0, NOW));
    assert!(due(Tool::Codex, NOW - 4 * MIN, NOW - MIN, NOW), "the answer that ended used some of the plan");
    assert!(!due(Tool::Codex, NOW - MIN / 2, NOW, NOW), "but not at every answer of a quick talk");
    assert!(!due(Tool::Claude, 0, NOW, NOW) && !due(Tool::Opencode, 0, NOW, NOW));
}

#[test]
fn codex_answers_among_other_messages() {
    assert!(codex::answer(r#"{"method":"remoteControl/status/changed","params":{}}"#).is_none());
    assert!(codex::answer(r#"{"id":0,"result":{}}"#).is_none());
    let line = json!({ "id": 1, "result": { "rateLimits": {
        "primary": { "usedPercent": 44, "windowDurationMins": 300, "resetsAt": 1_800_000_000 }, "secondary": null,
    }}});
    let meters = codex::answer(&line.to_string()).unwrap().unwrap();
    assert_eq!(meters.len(), 1);
    assert_eq!((meters[0].minutes, meters[0].used, meters[0].resets_at), (300, Some(44.0), 1_800_000_000_000));
    let out =
        r#"{"error":{"code":-32600,"message":"codex account authentication required to read rate limits"},"id":1}"#;
    assert!(codex::answer(out).unwrap().unwrap_err().to_string().contains("codex login"));
}

#[test]
fn antigravity_is_read_wherever_the_known_fields_are() {
    let text = json!({ "groups": [
        { "name": "Gemini", "buckets": [
            { "name": "", "window": "5h", "remaining_fraction": 0.7, "reset_time": "2026-12-27T15:10:00Z" },
            { "window": "weekly", "remaining_fraction": 0.1, "disabled": true },
        ]},
        { "name": "Claude e GPT", "window": "weekly", "remaining_fraction": 0.52 },
    ]});
    let meters = antigravity::meters(&text.to_string()).unwrap();
    let seen: Vec<_> = meters.iter().map(|m| (m.name.as_str(), m.minutes, m.used.unwrap().round())).collect();
    assert_eq!(seen, [("Gemini", 300, 30.0), ("Claude e GPT", 10_080, 48.0)]);
    assert!(meters[0].resets_at > 0 && meters[1].resets_at == 0);
    assert!(antigravity::meters(r#"{"other":1}"#).is_none(), "an unknown shape is said, not guessed");
    assert!(antigravity::meters("Error: Please sign in").is_none());
}

#[test]
fn litellm_takes_the_address_people_have_and_keeps_the_key_off_the_open_network() {
    for ok in ["https://ia.exemplo.com", "https://ia.exemplo.com/v1/", " https://ia.exemplo.com/?x=1 "] {
        assert_eq!(litellm::address(ok).unwrap(), "https://ia.exemplo.com");
    }
    for here in ["http://localhost:4000/v1", "http://127.0.0.1:4000", "http://[::1]:4000/"] {
        assert!(litellm::address(here).is_ok(), "{here}");
    }
    for bad in ["http://ia.exemplo.com", "http://localhost.exemplo.com", "ftp://localhost", ""] {
        assert!(litellm::address(bad).is_err(), "{bad}");
    }
}

#[test]
fn a_budget_is_a_share_of_its_ceiling_and_without_one_only_the_spending() {
    let with = br#"{"key":"x","info":{"spend":28.5,"max_budget":50.0,"budget_reset_at":"2027-01-01T00:00:00Z"}}"#;
    let m = litellm::meter(with).unwrap();
    assert_eq!((m.used, m.spent, m.budget), (Some(57.0), Some(28.5), Some(50.0)));
    assert!(m.resets_at > 0);
    let without = litellm::meter(br#"{"info":{"spend":3.2,"max_budget":null}}"#).unwrap();
    assert_eq!((without.used, without.spent, without.budget), (None, Some(3.2), None));
    assert!(litellm::meter(b"<html>").is_err());
}

#[cfg(unix)]
#[test]
fn a_program_that_stays_open_is_dismissed_after_its_answer() {
    let script = "echo ruido; echo ok; cat > /dev/null";
    let mut cmd = Command::new("sh");
    cmd.args(["-c", script]).stdin(Stdio::piped()).stdout(Stdio::piped());
    let start = Instant::now();
    let said = ask(&mut cmd, "oi\n", |l| (l == "ok").then(|| l.to_string())).unwrap();
    assert_eq!(said, "ok");
    assert!(start.elapsed() < Duration::from_secs(5));
    let mut mute = Command::new("true");
    mute.stdin(Stdio::piped()).stdout(Stdio::piped());
    assert!(ask(&mut mute, "", |l| Some(l.to_string())).is_err());
}
