use super::*;
use crate::forge::ChecksStatus;
use serde_json::json;

#[test]
fn jobs_keep_the_state_and_drop_links_outside_github() {
    let runs: RunList = serde_json::from_value(json!({ "check_runs": [
        { "name": "build", "html_url": "https://github.com/a/b/actions/runs/1", "status": "completed", "conclusion": "success" },
        { "name": "deploy", "html_url": "https://evil.example/x", "status": "in_progress" },
        { "name": "test", "html_url": "https://github.com/a/b/actions/runs/2", "status": "completed", "conclusion": "failure" },
    ] })).unwrap();
    let got = jobs(runs.check_runs);
    assert_eq!(got[0].state, ChecksStatus::Success);
    assert_eq!(got[1].state, ChecksStatus::Running);
    assert_eq!(got[1].url, "");
    assert_eq!(got[2].state, ChecksStatus::Failure);
}

#[test]
fn a_finished_job_says_how_long_it_took_and_a_broken_clock_says_nothing() {
    let run = |from: serde_json::Value, to: serde_json::Value| {
        let runs: RunList = serde_json::from_value(json!({ "check_runs": [
            { "name": "test", "status": "completed", "conclusion": "success", "started_at": from, "completed_at": to },
        ] }))
        .unwrap();
        jobs(runs.check_runs)[0].seconds
    };
    assert_eq!(run(json!("2026-12-29T13:00:00Z"), json!("2026-12-29T13:03:07Z")), 187);
    assert_eq!(run(json!("2026-12-29T13:00:00Z"), json!(null)), 0, "still running");
    assert_eq!(run(json!("2026-12-29T13:00:00Z"), json!("2026-12-29T12:59:00Z")), 0, "ends before it starts");
    assert_eq!(run(json!("soon"), json!("2026-12-29T12:59:00Z")), 0);
}

#[test]
fn a_failure_past_the_first_dozen_jobs_is_still_listed() {
    let mut list = vec![json!({ "name": "ok", "status": "completed", "conclusion": "success" }); 40];
    list.push(json!({ "name": "late", "status": "completed", "conclusion": "failure" }));
    let runs: RunList = serde_json::from_value(json!({ "check_runs": list })).unwrap();
    assert!(jobs(runs.check_runs).iter().any(|j| j.name == "late" && j.state == ChecksStatus::Failure));
}
