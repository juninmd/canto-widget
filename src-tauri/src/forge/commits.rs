//! The commits of one PR/MR, read only when its enlarged alert opens. One request per forge, oldest first.
use serde::{Deserialize, Serialize};

use crate::blocking::run;
use crate::error::Result;
use crate::github::detail::clip;

/// One page: GitHub itself lists at most 250 commits of a PR.
const PER_PAGE: usize = 100;
const MAX_TITLE: usize = 200;

#[derive(Debug, Clone, Serialize, PartialEq)]
pub struct PrCommit {
    /// Short sha, as the forges show it.
    pub sha: String,
    pub title: String,
    /// The account when the forge knows it, else the name written in the commit.
    pub author: String,
    pub created_at: String,
    /// Empty when the link leaves the forge.
    pub url: String,
}

fn commit(sha: &str, message: &str, author: String, created_at: String, url: String, home: &str) -> PrCommit {
    PrCommit {
        sha: sha.chars().take(7).collect(),
        title: clip(message.lines().next().unwrap_or(""), MAX_TITLE),
        author,
        created_at,
        url: if url.starts_with(home) { url } else { String::new() },
    }
}

#[derive(Deserialize)]
struct GithubCommit {
    sha: String,
    #[serde(default)]
    html_url: String,
    commit: GithubInner,
    #[serde(default)]
    author: Option<GithubUser>,
}

#[derive(Deserialize)]
struct GithubInner {
    #[serde(default)]
    message: String,
    #[serde(default)]
    author: Option<Signature>,
}

#[derive(Deserialize, Default)]
struct Signature {
    #[serde(default)]
    name: String,
    #[serde(default)]
    date: String,
}

#[derive(Deserialize)]
struct GithubUser {
    /// A commit whose author has no account comes with an empty object.
    #[serde(default)]
    login: String,
}

fn from_github(raw: Vec<GithubCommit>) -> Vec<PrCommit> {
    raw.into_iter()
        .map(|c| {
            let by = c.commit.author.unwrap_or_default();
            let author = c.author.map(|a| a.login).filter(|l| !l.is_empty()).unwrap_or(by.name);
            commit(&c.sha, &c.commit.message, author, by.date, c.html_url, "https://github.com/")
        })
        .collect()
}

#[derive(Deserialize)]
struct GitlabCommit {
    id: String,
    #[serde(default)]
    title: String,
    #[serde(default)]
    author_name: String,
    #[serde(default)]
    created_at: String,
    #[serde(default)]
    web_url: String,
}

/// GitLab answers newest first.
fn from_gitlab(base: &str, raw: Vec<GitlabCommit>) -> Vec<PrCommit> {
    let home = format!("{base}/");
    raw.into_iter().rev().map(|c| commit(&c.id, &c.title, c.author_name, c.created_at, c.web_url, &home)).collect()
}

#[tauri::command]
pub async fn github_pr_commits(app: tauri::AppHandle, repo: String, number: u64) -> Result<Vec<PrCommit>> {
    use crate::github::{client, network, response, API};
    crate::github::detail::check_target(&repo, number)?;
    run(move || {
        let url = format!("{API}/repos/{repo}/pulls/{number}/commits?per_page={PER_PAGE}");
        let token = crate::github::cmd_lists::token(&app)?;
        Ok(from_github(response(client()?.get(url).bearer_auth(token.as_str()).send().map_err(network)?)?))
    })
    .await
}

#[tauri::command]
pub async fn gitlab_mr_commits(app: tauri::AppHandle, project: String, iid: u64) -> Result<Vec<PrCommit>> {
    use crate::gitlab::{client, network, response};
    let id = crate::gitlab::review::target(&project, iid)?;
    run(move || {
        let acc = crate::gitlab::cmd::account(&app)?;
        let url = format!("{}/api/v4/projects/{id}/merge_requests/{iid}/commits?per_page={PER_PAGE}", acc.base);
        let res = client()?.get(url).bearer_auth(acc.token.as_str()).send().map_err(network)?;
        Ok(from_gitlab(&acc.base, response(res)?))
    })
    .await
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn a_github_commit_shows_its_first_line_and_the_account_behind_it() {
        let raw = json!([
            { "sha": "0123456789abcdef", "html_url": "https://github.com/a/b/commit/0123", "author": { "login": "ana" },
              "commit": { "message": "fix: x\n\nbody", "author": { "name": "Ana E.", "date": "2026-10-09T12:00:00Z" } } },
            { "sha": "abc", "html_url": "https://evil.io/c", "author": {}, "commit": { "message": "", "author": { "name": "Bia" } } },
            { "sha": "def", "author": null, "commit": { "message": "z", "author": null } }
        ]);
        let got = from_github(serde_json::from_value(raw).unwrap());
        assert_eq!((got[0].sha.as_str(), got[0].title.as_str(), got[0].author.as_str()), ("0123456", "fix: x", "ana"));
        assert_eq!((got[1].author.as_str(), got[1].url.as_str(), got[1].title.as_str()), ("Bia", "", ""));
        assert_eq!(got[2].author, "", "an unknown author is no error");
    }

    #[test]
    fn gitlab_commits_come_out_oldest_first_and_only_link_to_the_instance() {
        let raw = json!([
            { "id": "bbbbbbbbbb", "title": "second", "author_name": "Ana", "web_url": "https://gitlab.acme.io/g/p/-/commit/bb" },
            { "id": "aaaaaaaaaa", "title": "first", "web_url": "https://gitlab.acme.io.evil.io/x" }
        ]);
        let got = from_gitlab("https://gitlab.acme.io", serde_json::from_value(raw).unwrap());
        assert_eq!(got.iter().map(|c| c.title.as_str()).collect::<Vec<_>>(), ["first", "second"]);
        assert_eq!(got[0].url, "");
        assert!(got[1].url.ends_with("/commit/bb"));
    }
}
