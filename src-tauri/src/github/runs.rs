//! The check runs of a commit as the jobs a PR shows: how each one ended, how long it took and where its log is.
use serde::Deserialize;
use time::{format_description::well_known::Rfc3339, OffsetDateTime};

use crate::github::checks::{run_status, CheckRun};
use crate::github::detail::{PrJob, PREFIX};

/// One page of GitHub's answer: a job past it would be missing, and it could be the one that failed.
pub const MAX_JOBS: usize = 100;

#[derive(Deserialize)]
pub struct RunList {
    #[serde(default)]
    pub check_runs: Vec<Run>,
}

#[derive(Deserialize)]
pub struct Run {
    #[serde(default)]
    name: String,
    #[serde(default)]
    html_url: String,
    #[serde(default)]
    started_at: Option<String>,
    #[serde(default)]
    completed_at: Option<String>,
    #[serde(flatten)]
    run: CheckRun,
}

impl Run {
    /// Whole seconds between start and end; 0 while it runs or when GitHub's clock does not add up.
    fn seconds(&self) -> u64 {
        let at = |t: &Option<String>| t.as_deref().and_then(|t| OffsetDateTime::parse(t, &Rfc3339).ok());
        match (at(&self.started_at), at(&self.completed_at)) {
            (Some(from), Some(to)) => u64::try_from((to - from).whole_seconds()).unwrap_or(0),
            _ => 0,
        }
    }
}

pub fn jobs(runs: Vec<Run>) -> Vec<PrJob> {
    runs.into_iter()
        .take(MAX_JOBS)
        .map(|r| PrJob {
            state: run_status(&r.run),
            seconds: r.seconds(),
            url: if r.html_url.starts_with(PREFIX) { r.html_url } else { String::new() },
            name: r.name,
            stage: String::new(),
            label: String::new(),
        })
        .collect()
}

#[cfg(test)]
#[path = "runs_tests.rs"]
mod tests;
