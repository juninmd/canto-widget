//! CI status and merge conflicts of the PRs in the GitHub lists. The search API has neither, so each PR costs a
//! `pulls/{n}` call (head sha and `mergeable_state`), then the check runs (Actions, apps) and the legacy commit statuses of that sha.
use crate::resilient::LockExt;
use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use std::sync::Mutex;

use crate::checks_cache::{ChecksCache, Head};
use crate::error::{AppError, Result};
use crate::forge::{checks_from_github, valid_repo_path, ChecksStatus};
use crate::github::cmd::FORGE;
use crate::github::{client, network, response, API};

/// PRs checked per request: an uncached one costs four REST calls (pull, reviews, check runs, status).
pub const MAX_PRS: usize = 20;
const PARALLEL: usize = 4;

#[derive(Debug, Clone, Deserialize, PartialEq)]
pub struct PrRef {
    pub repo: String,
    pub number: u64,
}

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct PrChecks {
    pub repo: String,
    pub number: u64,
    pub status: ChecksStatus,
    /// The PR can't merge until someone resolves conflicts with its base.
    pub conflict: bool,
    pub additions: u64,
    pub deletions: u64,
    pub approvals: u32,
    pub changes_requested: bool,
}

/// `status` is queued/in_progress/completed/...; `conclusion` only arrives once completed.
#[derive(Debug, Clone, Default, Deserialize, PartialEq)]
pub struct CheckRun {
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub conclusion: Option<String>,
}

/// What GitHub says about one commit: its check runs plus the combined legacy status.
#[derive(Debug, Default)]
pub struct Signals {
    pub runs: Vec<CheckRun>,
    pub status_state: String,
    /// The combined status reads "pending" when nothing reported at all: only trust it with statuses.
    pub status_count: u64,
}

pub(crate) fn run_status(r: &CheckRun) -> ChecksStatus {
    if r.status != "completed" {
        return ChecksStatus::Running;
    }
    match r.conclusion.as_deref() {
        Some("success" | "neutral" | "skipped") => ChecksStatus::Success,
        Some("failure" | "timed_out" | "cancelled" | "action_required" | "startup_failure") => ChecksStatus::Failure,
        _ => ChecksStatus::None,
    }
}

/// Any failure wins, then anything still running; only all-green is a success; nothing reported is "sem CI".
pub fn combine(s: &Signals) -> ChecksStatus {
    let legacy = if s.status_count == 0 { ChecksStatus::None } else { checks_from_github(&s.status_state) };
    let all: Vec<ChecksStatus> =
        s.runs.iter().map(run_status).chain([legacy]).filter(|c| *c != ChecksStatus::None).collect();
    if all.contains(&ChecksStatus::Failure) {
        ChecksStatus::Failure
    } else if all.contains(&ChecksStatus::Running) {
        ChecksStatus::Running
    } else if all.is_empty() {
        ChecksStatus::None
    } else {
        ChecksStatus::Success
    }
}

#[derive(Debug, Deserialize)]
pub struct Review {
    #[serde(default)]
    pub(crate) user: Option<ReviewUser>,
    #[serde(default)]
    pub(crate) state: String,
}

#[derive(Debug, Deserialize)]
pub(crate) struct ReviewUser {
    pub(crate) login: String,
}

/// Each person's latest decisive verdict (`APPROVED` or `CHANGES_REQUESTED`): a comment or a pending draft says
/// nothing, and a dismissal takes the person's earlier verdict back.
pub(crate) fn verdicts(reviews: &[Review]) -> Vec<(&str, &str)> {
    let mut latest: Vec<(&str, &str)> = Vec::new();
    for r in reviews {
        let Some(user) = &r.user else { continue };
        let state = match r.state.as_str() {
            s @ ("APPROVED" | "CHANGES_REQUESTED" | "DISMISSED") => s,
            _ => continue,
        };
        latest.retain(|(login, _)| *login != user.login);
        if state != "DISMISSED" {
            latest.push((&user.login, state));
        }
    }
    latest
}

/// Approvals and whether changes are still requested.
pub fn review_summary(reviews: &[Review]) -> (u32, bool) {
    let latest = verdicts(reviews);
    let approvals = latest.iter().filter(|(_, s)| *s == "APPROVED").count() as u32;
    (approvals, latest.iter().any(|(_, s)| *s == "CHANGES_REQUESTED"))
}

/// GitHub says "dirty" once it found a conflict with the base; "unknown" while it is still computing.
pub fn conflicted(mergeable_state: &str) -> bool {
    mergeable_state == "dirty"
}

/// Webview input: valid `owner/repo` and number only, no repeats, at most `MAX_PRS`.
pub fn pick(prs: Vec<PrRef>) -> Vec<PrRef> {
    let mut out: Vec<PrRef> = Vec::new();
    for pr in prs.into_iter().filter(|p| p.number > 0 && valid_repo_path(&p.repo, 2)) {
        if out.len() == MAX_PRS {
            break;
        }
        if !out.contains(&pr) {
            out.push(pr);
        }
    }
    out
}

pub trait ChecksApi: Sync {
    fn head(&self, repo: &str, number: u64) -> Result<Head>;
    fn head_sha(&self, repo: &str, number: u64) -> Result<String> {
        Ok(self.head(repo, number)?.sha)
    }
    fn signals(&self, repo: &str, sha: &str) -> Result<Signals>;
}

/// Served from the cache when the head and its status are still fresh; zero calls in the common refresh.
pub fn status_for(cache: &ChecksCache, api: &impl ChecksApi, pr: &PrRef, now: i64) -> Result<(ChecksStatus, Head)> {
    let generation = cache.generation();
    let head_key = format!("{FORGE}|{}#{}", pr.repo, pr.number);
    let head = match cache.head(&head_key, now) {
        Some(head) => head,
        None => {
            let head = api.head(&pr.repo, pr.number)?;
            if head.sha.len() != 40 || !head.sha.chars().all(|c| c.is_ascii_hexdigit()) {
                return Err(AppError::Github("resposta inesperada: sha inválido".into()));
            }
            cache.put_head(generation, head_key, head.clone(), now);
            head
        }
    };
    let key = format!("{FORGE}|{}@{}", pr.repo, head.sha);
    if let Some(status) = cache.status(&key, now) {
        return Ok((status, head));
    }
    let status = combine(&api.signals(&pr.repo, &head.sha)?);
    cache.put_status(generation, key, status, now);
    Ok((status, head))
}

/// A few PRs at a time; a PR that fails is left out (the row keeps its "ver CI" link), and the rate limit stops the rest.
pub fn statuses(cache: &ChecksCache, api: &impl ChecksApi, prs: &[PrRef], now: i64) -> Vec<PrChecks> {
    let next = AtomicUsize::new(0);
    let stop = AtomicBool::new(false);
    let found = Mutex::new(Vec::new());
    std::thread::scope(|s| {
        for _ in 0..PARALLEL.min(prs.len()) {
            s.spawn(|| loop {
                let i = next.fetch_add(1, Ordering::Relaxed);
                if i >= prs.len() || stop.load(Ordering::Relaxed) {
                    break;
                }
                match status_for(cache, api, &prs[i], now) {
                    Ok(status) => found.lock_safe().push((i, status)),
                    Err(AppError::RateLimited { .. }) => stop.store(true, Ordering::Relaxed),
                    Err(_) => {}
                }
            });
        }
    });
    let mut found = found.into_inner().unwrap();
    found.sort_by_key(|(i, _)| *i);
    found
        .into_iter()
        .map(|(i, (status, head))| PrChecks {
            repo: prs[i].repo.clone(),
            number: prs[i].number,
            status,
            conflict: head.conflict,
            additions: head.additions,
            deletions: head.deletions,
            approvals: head.approvals,
            changes_requested: head.changes_requested,
        })
        .collect()
}

#[derive(Deserialize)]
struct PullDetail {
    head: PullHead,
    #[serde(default)]
    mergeable_state: String,
    #[serde(default)]
    additions: u64,
    #[serde(default)]
    deletions: u64,
}

#[derive(Deserialize)]
struct PullHead {
    sha: String,
}

#[derive(Deserialize)]
struct CheckRuns {
    #[serde(default)]
    check_runs: Vec<CheckRun>,
    #[serde(default)]
    total_count: u64,
}

/// Pages of 100 runs; a commit with more than 500 runs is judged on its first 500.
const MAX_RUN_PAGES: u32 = 5;

/// Every page of a commit's check runs until `total_count` is reached, the cap, or an empty page.
fn fetch_runs(mut page: impl FnMut(u32) -> Result<CheckRuns>) -> Result<Vec<CheckRun>> {
    let mut runs = Vec::new();
    for n in 1..=MAX_RUN_PAGES {
        let got = page(n)?;
        let empty = got.check_runs.is_empty();
        runs.extend(got.check_runs);
        if empty || runs.len() as u64 >= got.total_count {
            break;
        }
    }
    Ok(runs)
}

#[derive(Deserialize)]
struct CombinedStatus {
    #[serde(default)]
    state: String,
    #[serde(default)]
    total_count: u64,
}

pub struct GithubChecks<'a> {
    token: &'a str,
    http: reqwest::blocking::Client,
}

impl<'a> GithubChecks<'a> {
    pub fn new(token: &'a str) -> Result<Self> {
        Ok(Self { token, http: client()? })
    }

    fn get<T: for<'de> Deserialize<'de>>(&self, url: &str) -> Result<T> {
        response(self.http.get(url).bearer_auth(self.token).send().map_err(network)?)
    }
}

impl ChecksApi for GithubChecks<'_> {
    fn head(&self, repo: &str, number: u64) -> Result<Head> {
        let pull: PullDetail = self.get(&format!("{API}/repos/{repo}/pulls/{number}"))?;
        let reviews: Vec<Review> = self.get(&format!("{API}/repos/{repo}/pulls/{number}/reviews?per_page=100"))?;
        let (approvals, changes_requested) = review_summary(&reviews);
        Ok(Head {
            sha: pull.head.sha,
            conflict: conflicted(&pull.mergeable_state),
            additions: pull.additions,
            deletions: pull.deletions,
            approvals,
            changes_requested,
        })
    }

    fn signals(&self, repo: &str, sha: &str) -> Result<Signals> {
        let runs =
            fetch_runs(|n| self.get(&format!("{API}/repos/{repo}/commits/{sha}/check-runs?per_page=100&page={n}")))?;
        let status: CombinedStatus = self.get(&format!("{API}/repos/{repo}/commits/{sha}/status"))?;
        Ok(Signals { runs, status_state: status.state, status_count: status.total_count })
    }
}

#[cfg(test)]
#[path = "checks_tests.rs"]
mod tests;
