//! Which jobs made a PR's CI red, for the alert: the failed check runs (with the step that broke, when GitHub
//! Actions says so) and the failed legacy commit statuses. Only asked for a PR that just turned red.
use serde::Deserialize;

use crate::error::Result;
use crate::github::checks::{ChecksApi, GithubChecks};
use crate::github::{client, network, response, API};

/// Enough to name the culprits without turning the alert into a log.
pub const MAX_JOBS: usize = 5;
/// Each failed job costs one more call for its steps.
const MAX_STEP_LOOKUPS: usize = 3;
/// Check runs come 100 to a page; the cap bounds the calls on a commit with a huge number of runs.
const PER_PAGE: usize = 100;
const MAX_PAGES: u32 = 5;
const PREFIX: &str = "https://github.com/";

#[derive(Debug, Clone, PartialEq)]
pub struct FailedJob {
    /// The check run's id (which is the job id on GitHub Actions); 0 for a legacy commit status.
    pub id: u64,
    pub name: String,
    /// Empty when the link isn't on github.com.
    pub url: String,
    pub step: Option<String>,
}

#[derive(Deserialize)]
struct Runs {
    #[serde(default)]
    check_runs: Vec<Run>,
}

#[derive(Deserialize)]
pub struct Run {
    #[serde(default)]
    pub id: u64,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub html_url: String,
    #[serde(default)]
    pub status: String,
    #[serde(default)]
    pub conclusion: Option<String>,
}

#[derive(Deserialize)]
struct Combined {
    #[cfg(desktop)]
    #[serde(default)]
    sha: String,
    #[serde(default)]
    statuses: Vec<Status>,
}

#[derive(Deserialize)]
pub struct Status {
    #[serde(default)]
    pub context: String,
    #[serde(default)]
    pub state: String,
    #[serde(default)]
    pub target_url: Option<String>,
}

#[derive(Deserialize)]
struct Job {
    #[serde(default)]
    steps: Vec<Step>,
}

#[derive(Deserialize)]
pub struct Step {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub conclusion: Option<String>,
}

pub(crate) fn safe(url: &str) -> String {
    if url.starts_with(PREFIX) {
        url.into()
    } else {
        String::new()
    }
}

fn failed_run(r: &Run) -> bool {
    r.status == "completed"
        && matches!(
            r.conclusion.as_deref(),
            Some("failure" | "timed_out" | "cancelled" | "action_required" | "startup_failure")
        )
}

/// The runs that failed, then the legacy statuses that did, in the order GitHub listed them.
pub fn failed_jobs(runs: &[Run], statuses: &[Status]) -> Vec<FailedJob> {
    let from_runs = runs.iter().filter(|r| failed_run(r)).map(|r| FailedJob {
        id: r.id,
        name: r.name.clone(),
        url: safe(&r.html_url),
        step: None,
    });
    let from_statuses = statuses.iter().filter(|s| matches!(s.state.as_str(), "failure" | "error")).map(|s| {
        FailedJob { id: 0, name: s.context.clone(), url: safe(s.target_url.as_deref().unwrap_or("")), step: None }
    });
    from_runs.chain(from_statuses).filter(|j| !j.name.is_empty()).take(MAX_JOBS).collect()
}

/// The first step that broke.
pub fn broken_step(steps: &[Step]) -> Option<String> {
    steps.iter().find(|s| s.conclusion.as_deref() == Some("failure")).map(|s| s.name.clone())
}

/// Pages oldest first until a short page or `MAX_PAGES`; `page` answers page `n` so the loop is testable offline.
fn all_runs(mut page: impl FnMut(u32) -> Result<Vec<Run>>) -> Result<Vec<Run>> {
    let mut all = Vec::new();
    for n in 1..=MAX_PAGES {
        let got = page(n)?;
        let short = got.len() < PER_PAGE;
        all.extend(got);
        if short {
            break;
        }
    }
    Ok(all)
}

/// The first page of what GitHub says about one commit, for whoever only needs to know if it is broken.
#[cfg(desktop)]
pub(crate) struct CommitSignals {
    pub sha: String,
    pub runs: Vec<Run>,
    pub statuses: Vec<Status>,
}

#[cfg(desktop)]
impl CommitSignals {
    /// A full page may have left a failure out.
    pub fn whole(&self) -> bool {
        self.runs.len() < PER_PAGE && self.statuses.len() < PER_PAGE
    }
}

#[cfg(desktop)]
pub(crate) fn commit_signals(token: &str, repo: &str, rev: &str) -> Result<CommitSignals> {
    let http = client()?;
    let get = |what: &str| {
        let url = format!("{API}/repos/{repo}/commits/{rev}/{what}?per_page={PER_PAGE}");
        http.get(url).bearer_auth(token).send().map_err(network)
    };
    let runs: Runs = response(get("check-runs")?)?;
    let combined: Combined = response(get("status")?)?;
    Ok(CommitSignals { sha: combined.sha, runs: runs.check_runs, statuses: combined.statuses })
}

/// Best effort: a PR whose details can't be read still gets its alert, just without the job names.
pub fn fetch(token: &str, repo: &str, number: u64) -> Result<Vec<FailedJob>> {
    let api = GithubChecks::new(token)?;
    let sha = api.head_sha(repo, number)?;
    let http = client()?;
    let get = |url: String| http.get(url).bearer_auth(token).send().map_err(network);
    let runs = all_runs(|n| {
        let url = format!("{API}/repos/{repo}/commits/{sha}/check-runs?per_page={PER_PAGE}&page={n}");
        Ok(response::<Runs>(get(url)?)?.check_runs)
    })?;
    let combined: Combined = response(get(format!("{API}/repos/{repo}/commits/{sha}/status"))?)?;
    let mut jobs = failed_jobs(&runs, &combined.statuses);
    for job in jobs.iter_mut().filter(|j| j.id > 0).take(MAX_STEP_LOOKUPS) {
        // Not every check run is a GitHub Actions job; the others answer 404 and just keep no step.
        let steps = get(format!("{API}/repos/{repo}/actions/jobs/{}", job.id)).and_then(response::<Job>);
        job.step = steps.ok().and_then(|j| broken_step(&j.steps));
    }
    Ok(jobs)
}

#[cfg(test)]
#[path = "failures_tests.rs"]
mod tests;
