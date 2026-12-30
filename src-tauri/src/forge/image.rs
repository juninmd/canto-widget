//! Pictures inside a PR/MR description or comment: downloaded in Rust and handed over as `data:` URLs, so the CSP
//! keeps blocking remote images. Only the forge's own image hosts are fetched, a redirect is followed by hand and
//! only to another of those hosts, and the GitLab token goes to the configured instance and nowhere else.
use base64::{engine::general_purpose::STANDARD as B64, Engine};
use reqwest::Url;
use tauri::Manager;

use crate::blocking::run;
use crate::error::{AppError, Result};
use crate::vault::AppState;

/// The recordings a description carries run to several MB.
pub const MAX_BYTES: usize = 10 * 1024 * 1024;
const RAW_HOST: &str = "raw.githubusercontent.com";
const MAX_HOPS: usize = 3;
const TYPES: &[&str] = &["image/png", "image/jpeg", "image/webp", "image/gif"];
const GITHUB_HOSTS: &[&str] = &[
    "avatars.githubusercontent.com",
    "user-images.githubusercontent.com",
    "private-user-images.githubusercontent.com",
    RAW_HOST,
    "camo.githubusercontent.com",
    "objects.githubusercontent.com",
];

/// Whether the forge serves pictures from `url`: its CDN hosts, GitHub's attachment links, or the GitLab instance.
pub fn allowed(forge: &str, base: &str, url: &str) -> bool {
    let Ok(u) = Url::parse(url) else { return false };
    if u.scheme() != "https" || u.port().is_some() || !u.username().is_empty() {
        return false;
    }
    match forge {
        "github" => {
            let host = u.host_str().unwrap_or_default();
            GITHUB_HOSTS.contains(&host) || (host == "github.com" && u.path().starts_with("/user-attachments/"))
        }
        "gitlab" => !base.is_empty() && url.starts_with(&format!("{base}/")),
        _ => false,
    }
}

/// A file of a repository linked by its page, `github.com/o/r/blob/<ref>/<path>?raw=true`, as the address that serves
/// its bytes: github.com only answers those links with a redirect to itself.
fn direct(url: &str) -> String {
    let Ok(mut u) = Url::parse(url) else { return url.to_string() };
    if u.host_str() != Some("github.com") {
        return url.to_string();
    }
    let path = u.path().to_string();
    let mut parts = path.trim_start_matches('/').splitn(4, '/');
    if let (Some(owner), Some(repo), Some("blob" | "raw"), Some(file)) =
        (parts.next(), parts.next(), parts.next(), parts.next())
    {
        if u.set_host(Some(RAW_HOST)).is_ok() {
            u.set_path(&format!("/{owner}/{repo}/{file}"));
            u.set_query(None);
            return u.to_string();
        }
    }
    url.to_string()
}

/// Who gets the token: the GitLab instance, always; on GitHub only the host that serves the files of a repository.
fn takes_token(forge: &str, url: &str) -> bool {
    match forge {
        "gitlab" => true,
        "github" => Url::parse(url).is_ok_and(|u| u.scheme() == "https" && u.host_str() == Some(RAW_HOST)),
        _ => false,
    }
}

fn data_url(content_type: &str, bytes: &[u8]) -> Option<String> {
    let kind = content_type.split(';').next()?.trim().to_ascii_lowercase();
    (TYPES.contains(&kind.as_str()) && !bytes.is_empty() && bytes.len() <= MAX_BYTES)
        .then(|| format!("data:{kind};base64,{}", B64.encode(bytes)))
}

fn download(forge: &str, base: &str, token: Option<&str>, url: &str) -> Option<String> {
    let http = crate::gitlab::client().ok()?;
    let mut current = url.to_string();
    for _ in 0..=MAX_HOPS {
        if !allowed(forge, base, &current) {
            return None;
        }
        let mut req = http.get(&current);
        if let (true, Some(t)) = (takes_token(forge, &current), token) {
            req = req.bearer_auth(t);
        }
        let res = req.send().ok()?;
        if res.status().is_redirection() {
            let next = res.headers().get(reqwest::header::LOCATION)?.to_str().ok()?;
            current = Url::parse(&current).ok()?.join(next).ok()?.to_string();
            continue;
        }
        let res = res.error_for_status().ok()?;
        let kind = res.headers().get(reqwest::header::CONTENT_TYPE)?.to_str().ok()?.to_string();
        // Without Content-Length the body might not end: read at most one byte past the cap.
        let mut bytes = Vec::new();
        std::io::Read::read_to_end(&mut std::io::Read::take(res, MAX_BYTES as u64 + 1), &mut bytes).ok()?;
        return data_url(&kind, &bytes);
    }
    None
}

/// One picture of a description; a failure is an error the UI answers with a link, never a broken image.
#[tauri::command]
pub async fn forge_image(app: tauri::AppHandle, forge: String, url: String) -> Result<String> {
    run(move || {
        let state = app.state::<AppState>();
        if !state.is_unlocked() {
            return Err(AppError::Locked);
        }
        let (base, token) = match forge.as_str() {
            "gitlab" => state.gitlab_config()?.map(|c| (c.base_url.clone(), Some(c.token.clone()))).unwrap_or_default(),
            _ => (String::new(), None),
        };
        // A GitLab description links its uploads relative to the instance.
        let url = if forge == "gitlab" && url.starts_with('/') && !url.starts_with("//") {
            format!("{base}{url}")
        } else {
            direct(&url)
        };
        if !allowed(&forge, &base, &url) {
            return Err(AppError::Format(
                crate::lang::tr("imagem de um endereço não permitido", "image from a disallowed address").into(),
            ));
        }
        // Public files need no login, so the GitHub token is only read for the private ones.
        let got = download(&forge, &base, token.as_deref(), &url).or_else(|| {
            let token = takes_token(&forge, &url).then(|| crate::github::cmd_lists::token(&app).ok()).flatten();
            token.filter(|_| forge == "github").and_then(|t| download(&forge, &base, Some(t.as_str()), &url))
        });
        got.ok_or_else(|| {
            AppError::Format(crate::lang::tr("não deu para baixar a imagem", "could not download the image").into())
        })
    })
    .await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_the_forges_picture_hosts_pass() {
        assert!(allowed("github", "", "https://user-images.githubusercontent.com/1/a.png"));
        assert!(allowed("github", "", "https://github.com/user-attachments/assets/abc"));
        assert!(!allowed("github", "", "https://github.com/juninmd/x/issues"));
        assert!(!allowed("github", "", "http://user-images.githubusercontent.com/1/a.png"));
        assert!(!allowed("github", "", "https://user-images.githubusercontent.com.evil.io/a.png"));
        assert!(!allowed("github", "", "https://user:pw@user-images.githubusercontent.com/a.png"));
        assert!(!allowed("github", "", "https://user-images.githubusercontent.com:8443/a.png"));
        assert!(allowed("gitlab", "https://gitlab.acme.io", "https://gitlab.acme.io/g/p/uploads/h/a.png"));
        assert!(!allowed("gitlab", "https://gitlab.acme.io", "https://gitlab.acme.io.evil.io/a.png"));
        assert!(!allowed("gitlab", "", "https://gitlab.acme.io/a.png"), "no instance configured");
        assert!(!allowed("steam", "", "https://user-images.githubusercontent.com/a.png"));
    }

    /// The link every pull request of this repository uses for its prints.
    #[test]
    fn a_file_linked_by_its_page_is_read_from_the_host_that_serves_it() {
        let url = direct("https://github.com/acme/atlas/blob/claude/fix-1/docs/prints/a%20b.png?raw=true");
        assert_eq!(url, "https://raw.githubusercontent.com/acme/atlas/claude/fix-1/docs/prints/a%20b.png");
        assert!(allowed("github", "", &url));
        assert_eq!(direct("https://github.com/a/b/raw/main/x.png"), "https://raw.githubusercontent.com/a/b/main/x.png");
        for same in [
            "https://github.com/user-attachments/assets/abc",
            "https://github.com/a/b/issues/1",
            "https://evil.io/a/b/blob/main/x.png",
        ] {
            assert_eq!(direct(same), same);
        }
        assert!(!allowed("github", "", &direct("http://github.com/a/b/blob/main/x.png")), "no TLS");
    }

    #[test]
    fn the_github_token_only_goes_to_the_host_of_repository_files() {
        assert!(takes_token("github", "https://raw.githubusercontent.com/a/b/main/x.png"));
        assert!(!takes_token("github", "https://raw.githubusercontent.com.evil.io/a.png"));
        assert!(!takes_token("github", "https://camo.githubusercontent.com/x"));
        assert!(!takes_token("github", "https://github.com/user-attachments/assets/abc"));
    }

    #[test]
    fn only_raster_pictures_within_the_cap_become_data_urls() {
        assert!(data_url("image/png", b"x").unwrap().starts_with("data:image/png;base64,"));
        assert!(data_url("image/svg+xml", b"<svg/>").is_none(), "svg can carry script");
        assert!(data_url("text/html", b"x").is_none());
        assert!(data_url("image/png", b"").is_none());
        assert!(data_url("image/gif; charset=x", &vec![0; MAX_BYTES + 1]).is_none());
    }
}
