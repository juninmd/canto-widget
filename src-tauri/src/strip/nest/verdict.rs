//! What a commit's check runs and statuses add up to, for a bird that only cares about broken or fixed.
use crate::github::failures::{safe, Run, Status};

#[derive(Debug, Clone, PartialEq)]
pub enum Verdict {
    /// The job and its link.
    Red(String, String),
    Green,
    Running,
    /// It ended with no answer: canceled, or no CI at all.
    Silent,
}

pub fn judge(runs: &[Run], statuses: &[Status]) -> Verdict {
    let ended = |r: &Run, how: &[&str]| r.conclusion.as_deref().is_some_and(|c| how.contains(&c));
    if let Some(r) = runs.iter().find(|r| ended(r, &["failure", "timed_out", "startup_failure"])) {
        return Verdict::Red(r.name.clone(), safe(&r.html_url));
    }
    if let Some(s) = statuses.iter().find(|s| matches!(s.state.as_str(), "failure" | "error")) {
        return Verdict::Red(s.context.clone(), safe(s.target_url.as_deref().unwrap_or("")));
    }
    if runs.iter().any(|r| r.status != "completed") || statuses.iter().any(|s| s.state == "pending") {
        return Verdict::Running;
    }
    // Canceled by hand or by a newer push: neither a break nor a pass.
    let passed = runs.iter().all(|r| ended(r, &["success", "neutral", "skipped"]));
    if passed && !(runs.is_empty() && statuses.is_empty()) {
        Verdict::Green
    } else {
        Verdict::Silent
    }
}
