use std::time::Duration;

use super::verdict::judge;
use super::watch::{due, in_use, Owner, Pushed};
use super::*;
use crate::github::failures::{Run, Status};

const NOW: i64 = 1_789_700_400_000; // 2026-09-18T03:00:00Z

fn run(name: &str, status: &str, conclusion: Option<&str>) -> Run {
    Run {
        id: 1,
        name: name.into(),
        html_url: format!("https://github.com/acme/api/runs/{name}"),
        status: status.into(),
        conclusion: conclusion.map(String::from),
    }
}

fn red() -> Verdict {
    Verdict::Red("lint".into(), String::new())
}

/// One look at `acme/api`, at commit `sha`.
fn look(nest: &Nest, sha: &str, verdict: Verdict) -> Canary {
    let mains = vec![("acme/api".to_string(), Some((sha.to_string(), verdict)))];
    nest.settle(Reading { mains: Some(mains), ..Default::default() }, NOW);
    nest.view(NOW, false, 0)
}

fn prs(answered: &[(&str, ChecksStatus)]) -> Reading {
    let listed = HashSet::from(["acme/api#7".to_string()]);
    let found = answered.iter().map(|(k, s)| (k.to_string(), *s)).collect();
    Reading { prs: Some((listed, found)), ..Default::default() }
}

#[test]
fn a_failed_job_breaks_the_branch_and_is_named() {
    let runs = [run("build", "completed", Some("success")), run("lint", "completed", Some("failure"))];
    assert_eq!(judge(&runs, &[]), Verdict::Red("lint".into(), "https://github.com/acme/api/runs/lint".into()));
}

#[test]
fn a_canceled_run_is_neither_a_break_nor_a_pass() {
    let runs = [run("build", "completed", Some("success")), run("lint", "completed", Some("cancelled"))];
    assert_eq!(judge(&runs, &[]), Verdict::Silent);
    let runs = [run("build", "completed", Some("success")), run("lint", "completed", Some("skipped"))];
    assert_eq!(judge(&runs, &[]), Verdict::Green);
}

#[test]
fn running_and_missing_ci_are_told_apart() {
    assert_eq!(judge(&[run("build", "in_progress", None)], &[]), Verdict::Running);
    assert_eq!(judge(&[], &[]), Verdict::Silent);
    let status = |state: &str| Status { context: "ci/old".into(), state: state.into(), target_url: None };
    assert_eq!(judge(&[], &[status("pending")]), Verdict::Running);
    assert_eq!(judge(&[], &[status("success")]), Verdict::Green);
    assert_eq!(judge(&[], &[status("error")]), Verdict::Red("ci/old".into(), String::new()));
}

#[test]
fn a_broken_main_stays_broken_until_a_run_passes_and_then_the_bird_sings() {
    let nest = Nest::default();
    let broken = look(&nest, "a", red()).broken;
    assert_eq!((broken[0].job.as_str(), broken[0].sha.as_str()), ("lint", "a"));
    assert_eq!(look(&nest, "b", Verdict::Running).broken, broken);
    assert!(nest.busy());
    assert_eq!(look(&nest, "b", Verdict::Silent).broken, broken);
    assert!(!nest.busy(), "a canceled run is over");
    nest.settle(Reading { mains: Some(vec![("acme/api".into(), None)]), ..Default::default() }, NOW);
    assert_eq!(nest.view(NOW, false, 0).broken, broken, "no answer from GitHub changes nothing");
    assert_eq!(look(&nest, "b", Verdict::Green).passed.as_deref(), Some("acme/api"));
    assert!(nest.view(NOW, false, 0).broken.is_empty());
    assert!(nest.view(NOW + SONG_MS - 1, false, 0).passed.is_some());
    assert_eq!(nest.view(NOW + SONG_MS, false, 0).passed, None, "the song ends");
}

#[test]
fn green_is_news_only_on_a_commit_it_had_not_seen() {
    let nest = Nest::default();
    assert_eq!(look(&nest, "a", Verdict::Green).passed, None, "already green at launch");
    assert_eq!(look(&nest, "a", Verdict::Green).passed, None);
    assert_eq!(look(&nest, "b", Verdict::Green).passed.as_deref(), Some("acme/api"), "ran between two looks");
}

#[test]
fn a_pr_that_turns_green_makes_it_sing_even_after_a_look_with_no_answer() {
    let nest = Nest::default();
    nest.settle(prs(&[("acme/api#7", ChecksStatus::Running)]), NOW);
    nest.settle(prs(&[]), NOW);
    assert!(nest.busy());
    nest.settle(prs(&[("acme/api#7", ChecksStatus::Success)]), NOW);
    assert!(!nest.busy());
    assert_eq!(nest.view(NOW, false, 0).passed.as_deref(), Some("acme/api#7"));
}

#[test]
fn a_part_that_failed_keeps_what_was_known_and_a_lock_forgets_everything() {
    let nest = Nest::default();
    look(&nest, "a", red());
    nest.settle(Reading { stalled: Some((2, 48)), ..Default::default() }, NOW);
    nest.settle(Reading::default(), NOW);
    let bird = nest.view(NOW, true, 1);
    assert_eq!((bird.broken.len(), bird.quiet, bird.stalled, bird.stalled_hours, bird.down), (1, true, 2, 48, 1));
    nest.settle(Reading { mains: Some(vec![]), ..Default::default() }, NOW);
    assert!(nest.view(NOW, false, 0).broken.is_empty(), "no longer in use");
    nest.clear();
    assert_eq!(nest.view(NOW, false, 0), Canary::default());
}

#[test]
fn only_repositories_the_user_works_on_are_read() {
    let repo = |name: &str, at: &str, archived| Pushed {
        full_name: name.into(),
        owner: Owner { login: name.split('/').next().unwrap().into() },
        archived,
        pushed_at: Some(at.into()),
    };
    let (today, old) = ("2026-09-18T01:00:00Z", "2026-09-10T01:00:00Z");
    let list = vec![
        repo("Me/today", today, false),
        repo("Me/kept", today, true),
        repo("acme/busy", today, false),
        repo("acme/mine", old, false),
        repo("Me/old", old, false),
    ];
    let with_prs = HashSet::from(["acme/mine".to_string(), "stranger/lib".to_string()]);
    assert_eq!(in_use(list, &with_prs, "me", NOW), ["Me/today", "acme/mine"]);
    let many = (0..20).map(|i| repo(&format!("me/r{i}"), today, false)).collect();
    assert_eq!(in_use(many, &HashSet::new(), "me", NOW).len(), 6);
}

#[test]
fn it_looks_sooner_while_a_ci_runs_and_waits_for_the_quota() {
    let after = |secs| Some(Duration::from_secs(secs));
    assert!(due(None, false, NOW, 0));
    assert!(!due(after(120), false, NOW, 0));
    assert!(due(after(120), true, NOW, 0));
    assert!(due(after(300), false, NOW, 0));
    assert!(!due(after(300), true, NOW, NOW + 1));
}

#[test]
fn a_config_from_before_the_bird_gets_it_and_a_no_is_kept() {
    let read = |json: &str| serde_json::from_str::<crate::strip::StripConfig>(json).unwrap().canary;
    assert!(read(r#"{"enabled":true}"#));
    assert!(!read(r#"{"enabled":true,"canary":false}"#));
}
