//! Reads GitHub for the canary: the default branch of the repositories in use and the PR lists the tab already caches.
use std::collections::HashSet;
use std::time::{Duration, Instant};

use serde::Deserialize;
use tauri::{AppHandle, Manager};
use zeroize::Zeroizing;

use crate::error::{AppError, Result};
use crate::forge::filter::{ForgeFilter, Order, Section, Sort};
use crate::forge::{self, valid_repo_path, ForgeList};
use crate::github::checks::{self, GithubChecks, PrRef};
use crate::github::cmd::{valid_token, GithubState};
use crate::github::cmd_lists::Github;
use crate::github::failures::commit_signals;
use crate::github::{client, network, response, API};
use crate::model::now_ms;
use crate::strip::nest::verdict::{judge, Verdict};
use crate::strip::nest::{Nest, Reading};
use crate::strip::StripState;
use crate::vault::AppState;

const TICK: Duration = Duration::from_secs(15);
/// Connecting GitHub wakes nobody.
const LOGGED_OUT: Duration = Duration::from_secs(60);
const INTERVAL: Duration = Duration::from_secs(5 * 60);
/// While a CI runs, its end is what the bird waits for.
const BUSY: Duration = Duration::from_secs(90);
/// Two calls each per reading.
const MAX_REPOS: usize = 6;
const RECENT_MS: i64 = 2 * 24 * 3_600_000;

#[derive(Debug, Deserialize)]
pub struct Owner {
    pub login: String,
}

/// A repository the user can push to.
#[derive(Debug, Deserialize)]
pub struct Pushed {
    pub full_name: String,
    pub owner: Owner,
    #[serde(default)]
    pub archived: bool,
    #[serde(default)]
    pub pushed_at: Option<String>,
}

/// The user's own repositories with a push in the last two days, and the shared ones with an open PR of theirs.
/// A repository they can't push to stays out: its broken main isn't theirs to fix.
pub fn in_use(repos: Vec<Pushed>, with_prs: &HashSet<String>, login: &str, now: i64) -> Vec<String> {
    let wanted = |r: &Pushed| {
        let at = r.pushed_at.as_deref().and_then(crate::strip::snapshot::ms);
        let recent = r.owner.login.eq_ignore_ascii_case(login) && at.is_some_and(|at| now - at < RECENT_MS);
        !r.archived && valid_repo_path(&r.full_name, 2) && (recent || with_prs.contains(&r.full_name))
    };
    repos.into_iter().filter(wanted).take(MAX_REPOS).map(|r| r.full_name).collect()
}

/// Whether it is time to read again. `not_before` is when GitHub's quota comes back.
pub fn due(since: Option<Duration>, busy: bool, now: i64, not_before: i64) -> bool {
    now >= not_before && since.is_none_or(|t| t >= if busy { BUSY } else { INTERVAL })
}

fn repos(token: &str) -> Result<Vec<Pushed>> {
    let who = "affiliation=owner,collaborator,organization_member";
    let url = format!("{API}/user/repos?{who}&sort=pushed&direction=desc&per_page=30");
    response(client()?.get(url).bearer_auth(token).send().map_err(network)?)
}

fn my_prs(state: &AppState, cred: &Zeroizing<String>, text: &str, sort: Sort, order: Order) -> Result<ForgeList> {
    let filter = ForgeFilter { text: text.into(), kind: forge::filter::Kind::Pr, sort, order };
    forge::list_page::<Github>(&state.forges, cred, Section::MyPrs, 1, &filter, false)
}

/// Reads what it can: a part that fails keeps what was known, and the rate limit leaves the rest for `not_before`.
fn read(state: &AppState, cred: &Zeroizing<String>, account: &str, hours: u32, not_before: &mut i64) -> Reading {
    let now = now_ms();
    let mut out = Reading::default();
    let mut limited = |e: &AppError| {
        if let AppError::RateLimited { reset_at, .. } = e {
            *not_before = (*reset_at).max(now + INTERVAL.as_millis() as i64);
        }
        matches!(e, AppError::RateLimited { .. })
    };
    let mut with_prs = HashSet::new();
    match my_prs(state, cred, "", Sort::Updated, Order::Desc) {
        Ok(mine) => {
            with_prs = mine.items.iter().map(|i| i.repo.clone()).collect();
            let refs = mine.items.iter().map(|i| PrRef { repo: i.repo.clone(), number: i.number }).collect();
            if let Ok(api) = GithubChecks::new(cred.as_str()) {
                let found = checks::statuses(&state.forges.checks, &api, &checks::pick(refs), now);
                let ci = found.into_iter().map(|c| (format!("{}#{}", c.repo, c.number), c.status)).collect();
                out.prs = Some((mine.items.iter().map(|i| format!("{}#{}", i.repo, i.number)).collect(), ci));
            }
        }
        Err(e) if limited(&e) => return out,
        Err(_) => {}
    }
    match my_prs(state, cred, "review:none draft:false", Sort::Created, Order::Asc) {
        Ok(waiting) => {
            out.stalled = Some((crate::my_pr_events::stalled(&waiting.items, now, hours).len() as u32, hours))
        }
        Err(e) if limited(&e) => return out,
        Err(_) => {}
    }
    let list = match repos(cred) {
        Ok(list) => in_use(list, &with_prs, account, now),
        Err(e) => {
            limited(&e);
            return out;
        }
    };
    let mut stopped = false;
    let mut look = |repo: &str| {
        // The vault may have locked since the last call.
        if stopped || login(state).as_deref() != Some(account) {
            return None;
        }
        // `HEAD` is the default branch, whatever its name.
        match commit_signals(cred, repo, "HEAD") {
            Ok(c) => {
                let verdict = judge(&c.runs, &c.statuses);
                let unsure = verdict == Verdict::Green && !c.whole();
                Some((c.sha, if unsure { Verdict::Silent } else { verdict }))
            }
            Err(e) => {
                stopped = limited(&e);
                None
            }
        }
    };
    out.mains = Some(list.into_iter().map(|repo| (look(&repo), repo)).map(|(seen, repo)| (repo, seen)).collect());
    out
}

/// The login being followed, or `None` when there is nothing to read.
fn login(state: &AppState) -> Option<String> {
    let cfg = state.is_unlocked().then(|| state.github_config().ok().flatten()).flatten()?;
    (!cfg.tokens.access_token.is_empty()).then_some(cfg.login)
}

pub fn watch(app: AppHandle) {
    crate::resilient::supervise("canary", move || {
        let mut following: Option<String> = None;
        let mut cached_stamp: Option<crate::resilient::FileStamp> = None;
        let mut last: Option<Instant> = None;
        let mut not_before = 0;
        let mut seen = crate::resilient::wake_revision();
        loop {
            let on = crate::widgets::shows(&app, "main")
                || app.try_state::<StripState>().is_some_and(|s| {
                    let cfg = s.cfg();
                    cfg.enabled && cfg.canary && cfg.helper.ci
                });
            let nest = app.state::<Nest>();
            let state = app.state::<AppState>();
            let account = if on && state.is_unlocked() {
                let stamp = crate::resilient::file_stamp(&crate::store::github_path(&state.dir));
                if cached_stamp != Some(stamp) {
                    cached_stamp = Some(stamp);
                    login(&state)
                } else {
                    following.clone()
                }
            } else {
                cached_stamp = None;
                None
            };
            if account != following {
                nest.clear();
                (last, not_before) = (None, 0);
                following = account;
            }
            if let Some(account) = &following {
                if due(last.map(|t| t.elapsed()), nest.busy(), now_ms(), not_before) {
                    last = Some(Instant::now());
                    // No `touch()`: a background read must not keep the vault from auto-locking.
                    let hours = app.state::<crate::my_pr_alerts::MyPrAlerts>().get().stalled_hours;
                    if let Ok(cred) = valid_token(&state, &app.state::<GithubState>(), now_ms()) {
                        let reading = read(&state, &cred, account, hours, &mut not_before);
                        // The vault may have locked while GitHub was answering.
                        if login(&state) == following {
                            nest.settle(reading, now_ms());
                        }
                    }
                }
            }
            let pause = if following.is_some() { TICK } else { LOGGED_OUT };
            seen = crate::resilient::wait_watchers(seen, (on && state.is_unlocked()).then_some(pause));
        }
    });
}
