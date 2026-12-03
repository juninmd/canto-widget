//! The mentions subtab of the GitHub and GitLab tabs.
use serde::Serialize;
use tauri::Manager;

use crate::blocking::run;
use crate::error::{AppError, Result};
use crate::forge::filter::{ForgeFilter, Section};
use crate::forge::{self, ForgeItem};
use crate::github;
use crate::github::cmd::{valid_token, GithubState};
use crate::github::cmd_lists::Github;
use crate::gitlab;
use crate::gitlab::cmd::to_account;
use crate::mentions::feed::{self, MentionRow};
use crate::mentions::state::{self, MentionsUnread, GITHUB, GITLAB};
use crate::model::now_ms;
use crate::my_pr_alerts::MyPrAlerts;
use crate::vault::AppState;

#[derive(Serialize)]
pub struct MentionsReply {
    pub rows: Vec<MentionRow>,
    /// When the list left the forge (ms; 0 when it was just asked); older than now when it came from the cache.
    pub fetched_at: i64,
    /// Set when the rate limit forced a cached copy: fresh data only after this instant (ms).
    pub limited_until: Option<i64>,
    pub unread: u32,
}

/// Open threads that mention the user's @login directly (and their teams, when asked), newest first.
#[tauri::command]
pub async fn github_mentions(app: tauri::AppHandle, force: Option<bool>) -> Result<MentionsReply> {
    github_mentions_inner(app, force, true).await
}

pub(crate) async fn github_mentions_quiet(app: tauri::AppHandle, force: Option<bool>) -> Result<MentionsReply> {
    github_mentions_inner(app, force, false).await
}

async fn github_mentions_inner(app: tauri::AppHandle, force: Option<bool>, touch: bool) -> Result<MentionsReply> {
    run(move || {
        let state = app.state::<AppState>();
        if touch {
            state.touch();
        }
        let login = state.github_config()?.map(|c| c.login).filter(|l| !l.is_empty());
        let login = login.ok_or_else(|| AppError::Github("conecte sua conta do GitHub".into()))?;
        let cred = valid_token(&state, &app.state::<GithubState>(), now_ms())?;
        let filter = ForgeFilter::default();
        let force = force.unwrap_or(false);
        let mut list = forge::list_page::<Github>(&state.forges, &cred, Section::Mentioned, 1, &filter, force)?;
        let mut names = vec![login];
        if app.state::<MyPrAlerts>().get().team_mentions {
            let teams = forge::list_page::<Github>(&state.forges, &cred, Section::TeamMentioned, 1, &filter, force)?;
            list = feed::with_teams(list, teams);
            names.extend(github::teams::lookup(&cred));
        }
        let mut rows = rows(&list.items, &cred, &names);
        let unread = flag(&state, &app.state::<MentionsUnread>(), GITHUB, &mut rows)?;
        Ok(MentionsReply { rows, fetched_at: list.fetched_at, limited_until: list.limited_until, unread })
    })
    .await
}

fn rows(items: &[ForgeItem], token: &str, names: &[String]) -> Vec<MentionRow> {
    let found = feed::github_found(token, names, items);
    let mut rows = feed::github_rows(items, &found);
    feed::github_photos(&mut rows);
    rows
}

/// Marks what the user read or muted and remembers the list for the badge; returns how many are unread.
fn flag(state: &AppState, unread: &MentionsUnread, slot: usize, rows: &mut [MentionRow]) -> Result<u32> {
    let saved = state::load(state)?;
    feed::flag(rows, &saved);
    Ok(unread.set(slot, feed::lights(rows), &saved))
}

/// The user's mention to-dos: the pending ones and, when asked, the ones already done.
#[tauri::command]
pub async fn gitlab_mentions(app: tauri::AppHandle, include_done: Option<bool>) -> Result<MentionsReply> {
    run(move || {
        let state = app.state::<AppState>();
        state.touch();
        let cfg = state.gitlab_config()?.ok_or_else(|| AppError::Gitlab("conecte sua conta do GitLab".into()))?;
        let acc = to_account(&cfg);
        let todos = match include_done.unwrap_or(false) {
            true => gitlab::todos::mentions_with_done(&acc)?,
            false => gitlab::todos::mentions(&acc)?,
        };
        let mut rows = feed::gitlab_rows(&todos, &cfg.username);
        feed::gitlab_photos(&mut rows, &cfg.base_url);
        let unread = flag(&state, &app.state::<MentionsUnread>(), GITLAB, &mut rows)?;
        Ok(MentionsReply { rows, fetched_at: 0, limited_until: None, unread })
    })
    .await
}
