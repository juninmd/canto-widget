use super::*;
use crate::checks_cache::{FINAL_TTL_MS, HEAD_TTL_MS, RUNNING_TTL_MS};
use std::sync::atomic::{AtomicBool, AtomicU32};

fn run(status: &str, conclusion: Option<&str>) -> CheckRun {
    CheckRun { status: status.into(), conclusion: conclusion.map(Into::into) }
}

fn signals(runs: Vec<CheckRun>, state: &str, count: u64) -> Signals {
    Signals { runs, status_state: state.into(), status_count: count }
}

fn pr(repo: &str, number: u64) -> PrRef {
    PrRef { repo: repo.into(), number }
}

#[test]
fn any_failure_wins_over_running_and_success() {
    let s = signals(vec![run("completed", Some("success")), run("in_progress", None)], "failure", 1);
    assert_eq!(combine(&s), ChecksStatus::Failure);
    let s = signals(vec![run("completed", Some("timed_out")), run("queued", None)], "", 0);
    assert_eq!(combine(&s), ChecksStatus::Failure);
}

#[test]
fn something_pending_means_running() {
    let s = signals(vec![run("completed", Some("success")), run("queued", None)], "", 0);
    assert_eq!(combine(&s), ChecksStatus::Running);
    assert_eq!(combine(&signals(vec![run("completed", Some("success"))], "pending", 2)), ChecksStatus::Running);
}

#[test]
fn green_neutral_and_skipped_are_a_success() {
    let runs =
        vec![run("completed", Some("success")), run("completed", Some("neutral")), run("completed", Some("skipped"))];
    assert_eq!(combine(&signals(runs, "", 0)), ChecksStatus::Success);
    assert_eq!(combine(&signals(vec![], "success", 1)), ChecksStatus::Success);
}

#[test]
fn a_failure_on_the_second_page_of_check_runs_is_not_hidden() {
    let page = |n: u32| {
        Ok(match n {
            1 => CheckRuns {
                check_runs: (0..100).map(|_| run("completed", Some("success"))).collect(),
                total_count: 101,
            },
            _ => CheckRuns { check_runs: vec![run("completed", Some("failure"))], total_count: 101 },
        })
    };
    let runs = fetch_runs(page).unwrap();
    assert_eq!(runs.len(), 101);
    assert_eq!(combine(&signals(runs, "", 0)), ChecksStatus::Failure);
}

#[test]
fn check_run_pages_stop_at_the_cap_even_if_the_total_keeps_growing() {
    let calls = std::cell::Cell::new(0u32);
    let page = |_: u32| {
        calls.set(calls.get() + 1);
        Ok(CheckRuns {
            check_runs: (0..100).map(|_| run("completed", Some("success"))).collect(),
            total_count: u64::MAX,
        })
    };
    assert_eq!(fetch_runs(page).unwrap().len(), MAX_RUN_PAGES as usize * 100);
    assert_eq!(calls.get(), MAX_RUN_PAGES);
}

#[test]
fn nothing_reported_is_no_ci_even_though_the_combined_status_says_pending() {
    assert_eq!(combine(&signals(vec![], "pending", 0)), ChecksStatus::None);
}

#[test]
fn pick_drops_bad_input_repeats_and_caps_the_batch() {
    let mut input = vec![pr("../x", 1), pr("o/r?x=1", 2), pr("o/r", 0), pr("o/r", 3), pr("o/r", 3)];
    input.extend((10..40).map(|n| pr("o/r", n)));
    let out = pick(input);
    assert_eq!(out.len(), MAX_PRS);
    assert_eq!(out[0], pr("o/r", 3));
    assert_eq!(out[1], pr("o/r", 10));
}

struct Fake {
    sha: Mutex<String>,
    conflict: AtomicBool,
    signals: fn() -> Result<Signals>,
    heads: AtomicU32,
    calls: AtomicU32,
}

impl Fake {
    fn new(signals: fn() -> Result<Signals>) -> Self {
        Fake {
            sha: Mutex::new("a".repeat(40)),
            conflict: AtomicBool::new(false),
            signals,
            heads: AtomicU32::new(0),
            calls: AtomicU32::new(0),
        }
    }
}

impl ChecksApi for Fake {
    fn head(&self, _: &str, _: u64) -> Result<Head> {
        self.heads.fetch_add(1, Ordering::SeqCst);
        Ok(Head {
            sha: self.sha.lock().unwrap().clone(),
            conflict: self.conflict.load(Ordering::SeqCst),
            ..Head::default()
        })
    }
    fn signals(&self, _: &str, _: &str) -> Result<Signals> {
        self.calls.fetch_add(1, Ordering::SeqCst);
        (self.signals)()
    }
}

fn green() -> Result<Signals> {
    Ok(signals(vec![run("completed", Some("success"))], "", 0))
}

fn busy() -> Result<Signals> {
    Ok(signals(vec![run("in_progress", None)], "", 0))
}

#[test]
fn a_refresh_within_the_ttl_spends_no_calls() {
    let (cache, api) = (ChecksCache::default(), Fake::new(green));
    assert_eq!(status_for(&cache, &api, &pr("o/r", 1), 0).unwrap().0, ChecksStatus::Success);
    assert_eq!(status_for(&cache, &api, &pr("o/r", 1), HEAD_TTL_MS - 1).unwrap().0, ChecksStatus::Success);
    assert_eq!((api.heads.load(Ordering::SeqCst), api.calls.load(Ordering::SeqCst)), (1, 1));
}

#[test]
fn a_finished_head_is_kept_across_head_checks_but_a_new_push_is_fetched() {
    let (cache, api) = (ChecksCache::default(), Fake::new(green));
    status_for(&cache, &api, &pr("o/r", 1), 0).unwrap();
    status_for(&cache, &api, &pr("o/r", 1), HEAD_TTL_MS + 1).unwrap();
    assert_eq!((api.heads.load(Ordering::SeqCst), api.calls.load(Ordering::SeqCst)), (2, 1), "same sha, final state");
    *api.sha.lock().unwrap() = "b".repeat(40);
    status_for(&cache, &api, &pr("o/r", 1), 2 * HEAD_TTL_MS + 2).unwrap();
    assert_eq!(api.calls.load(Ordering::SeqCst), 2, "new sha after a push");
    const { assert!(FINAL_TTL_MS > 2 * HEAD_TTL_MS) };
}

#[test]
fn a_running_pipeline_is_asked_again_sooner() {
    let (cache, api) = (ChecksCache::default(), Fake::new(busy));
    status_for(&cache, &api, &pr("o/r", 1), 0).unwrap();
    status_for(&cache, &api, &pr("o/r", 1), RUNNING_TTL_MS + 1).unwrap();
    assert_eq!(api.calls.load(Ordering::SeqCst), 2);
}

#[test]
fn a_disconnect_drops_the_cached_status() {
    let (cache, api) = (ChecksCache::default(), Fake::new(green));
    status_for(&cache, &api, &pr("o/r", 1), 0).unwrap();
    cache.forget(FORGE);
    status_for(&cache, &api, &pr("o/r", 1), 1).unwrap();
    assert_eq!(api.calls.load(Ordering::SeqCst), 2);
}

#[test]
fn a_batch_keeps_input_order_and_stops_at_the_rate_limit() {
    let (cache, api) = (ChecksCache::default(), Fake::new(green));
    let prs: Vec<PrRef> = (1..=6).map(|n| pr("o/r", n)).collect();
    let got = statuses(&cache, &api, &prs, 0);
    assert_eq!(got.iter().map(|c| c.number).collect::<Vec<_>>(), vec![1, 2, 3, 4, 5, 6]);

    let limited = Fake::new(|| Err(AppError::RateLimited { message: "limite".into(), reset_at: 0 }));
    assert!(statuses(&ChecksCache::default(), &limited, &prs, 0).is_empty());
    assert!(limited.calls.load(Ordering::SeqCst) <= PARALLEL as u32, "no new PR starts after the limit");
}

#[test]
fn a_conflict_rides_along_with_the_ci_badge_and_clears_on_the_next_head_check() {
    let (cache, api) = (ChecksCache::default(), Fake::new(green));
    api.conflict.store(true, Ordering::SeqCst);
    let got = statuses(&cache, &api, &[pr("o/r", 1)], 0);
    assert_eq!((got[0].status, got[0].conflict), (ChecksStatus::Success, true));
    api.conflict.store(false, Ordering::SeqCst);
    assert!(status_for(&cache, &api, &pr("o/r", 1), HEAD_TTL_MS - 1).unwrap().1.conflict, "cached with the head");
    assert!(
        !status_for(&cache, &api, &pr("o/r", 1), HEAD_TTL_MS + 1).unwrap().1.conflict,
        "resolved after a fresh look"
    );
    assert_eq!(api.calls.load(Ordering::SeqCst), 1, "the CI of the same sha is still cached");
}

#[test]
fn only_a_dirty_merge_state_is_a_conflict() {
    assert!(conflicted("dirty"));
    for state in ["clean", "unknown", "blocked", "behind", "unstable", "draft", ""] {
        assert!(!conflicted(state), "{state}");
    }
}

fn review(login: &str, state: &str) -> Review {
    Review { user: Some(ReviewUser { login: login.into() }), state: state.into() }
}

#[test]
fn the_latest_decisive_review_of_each_person_counts() {
    let reviews = [
        review("ana", "CHANGES_REQUESTED"),
        review("bia", "APPROVED"),
        review("ana", "COMMENTED"),
        review("ana", "APPROVED"),
        review("caio", "PENDING"),
    ];
    assert_eq!(review_summary(&reviews), (2, false));
}

#[test]
fn changes_requested_stays_until_that_person_approves_or_is_dismissed() {
    let asked = [review("ana", "APPROVED"), review("bia", "CHANGES_REQUESTED")];
    assert_eq!(review_summary(&asked), (1, true));
    let dismissed = [review("bia", "CHANGES_REQUESTED"), review("bia", "DISMISSED")];
    assert_eq!(review_summary(&dismissed), (0, false));
    assert_eq!(review_summary(&[]), (0, false));
    assert_eq!(review_summary(&[Review { user: None, state: "APPROVED".into() }]), (0, false));
}
