//! Creator logos for the ranking, embedded as `data:` URLs (the webview's CSP loads no remote image). Fetched
//! once per logo from the leaderboard's own host and kept with the ranking; an `<img>` never runs SVG scripts.
use std::collections::BTreeMap;
use std::time::Duration;

use base64::{engine::general_purpose::STANDARD as B64, Engine};

use crate::models::feed::Model;

const HOST: &str = "https://artificialanalysis.ai";
const MAX_BYTES: usize = 64 * 1024;
/// Bounds one refresh: a page full of new creators fills in over the next ones.
const MAX_FETCH: usize = 60;
const THREADS: usize = 6;
const TYPES: &[&str] = &["image/svg+xml", "image/png", "image/jpeg", "image/webp"];

pub fn as_data_url(content_type: &str, bytes: &[u8]) -> Option<String> {
    let kind = content_type.split(';').next()?.trim().to_ascii_lowercase();
    (TYPES.contains(&kind.as_str()) && !bytes.is_empty() && bytes.len() <= MAX_BYTES)
        .then(|| format!("data:{kind};base64,{}", B64.encode(bytes)))
}

/// Logo paths the ranking uses that aren't stored yet, each once, in ranking order.
pub fn missing(models: &[Model], have: &BTreeMap<String, String>) -> Vec<String> {
    let mut out: Vec<String> = Vec::new();
    for path in models.iter().filter_map(|m| m.details.logo.as_ref()) {
        if !have.contains_key(path) && !out.contains(path) {
            out.push(path.clone());
        }
    }
    out.truncate(MAX_FETCH);
    out
}

/// Drops logos no model uses anymore, then adds what `fetch` could read; a failed one is retried next refresh.
pub fn fill(models: &[Model], have: &mut BTreeMap<String, String>, fetch: impl Fn(&str) -> Option<String> + Sync) {
    have.retain(|path, _| models.iter().any(|m| m.details.logo.as_deref() == Some(path.as_str())));
    let todo = missing(models, have);
    let got: Vec<(String, Option<String>)> = std::thread::scope(|s| {
        let fetch = &fetch;
        let workers: Vec<_> = todo
            .chunks(todo.len().div_ceil(THREADS).max(1))
            .map(|chunk| s.spawn(move || chunk.iter().map(|p| (p.clone(), fetch(p))).collect::<Vec<_>>()))
            .collect();
        workers.into_iter().flat_map(|w| w.join().unwrap_or_default()).collect()
    });
    have.extend(got.into_iter().filter_map(|(p, url)| Some((p, url?))));
}

pub fn download(path: &str) -> Option<String> {
    static CLIENT: std::sync::OnceLock<reqwest::blocking::Client> = std::sync::OnceLock::new();
    let client = crate::net::shared(&CLIENT, || {
        crate::net::client_builder()
            .user_agent("Mozilla/5.0 (compatible; canto-widget)")
            .timeout(Duration::from_secs(10))
            .build()
    })
    .ok()?;
    let res = client.get(format!("{HOST}{path}")).send().ok()?.error_for_status().ok()?;
    let kind = res.headers().get(reqwest::header::CONTENT_TYPE)?.to_str().ok()?.to_string();
    // Without Content-Length the body might not end: read at most one byte past the cap.
    let mut bytes = Vec::new();
    std::io::Read::read_to_end(&mut std::io::Read::take(res, MAX_BYTES as u64 + 1), &mut bytes).ok()?;
    as_data_url(&kind, &bytes)
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::fields::Details;

    fn model(id: &str, logo: Option<&str>) -> Model {
        Model {
            id: id.into(),
            details: Details { logo: logo.map(Into::into), ..Default::default() },
            ..Default::default()
        }
    }

    #[test]
    fn only_images_under_the_cap_become_data_urls() {
        assert_eq!(
            as_data_url("image/svg+xml; charset=utf-8", b"<svg/>").as_deref(),
            Some("data:image/svg+xml;base64,PHN2Zy8+")
        );
        assert_eq!(as_data_url("text/html", b"<svg/>"), None);
        assert_eq!(as_data_url("image/png", &vec![0; MAX_BYTES + 1]), None);
        assert_eq!(as_data_url("image/png", b""), None);
    }

    #[test]
    fn fetches_each_missing_logo_once_and_forgets_unused_ones() {
        let models = [
            model("a", Some("/img/logos/x.svg")),
            model("b", Some("/img/logos/x.svg")),
            model("c", Some("/img/logos/y.png")),
            model("d", None),
        ];
        let mut have = BTreeMap::from([
            ("/img/logos/old.svg".to_string(), "data:old".to_string()),
            ("/img/logos/y.png".to_string(), "data:y".to_string()),
        ]);
        let calls = std::sync::Mutex::new(Vec::new());
        fill(&models, &mut have, |p| {
            calls.lock().unwrap().push(p.to_string());
            Some(format!("data:{p}"))
        });
        assert_eq!(*calls.lock().unwrap(), ["/img/logos/x.svg"], "y is stored, x is asked once");
        assert_eq!(have.keys().collect::<Vec<_>>(), ["/img/logos/x.svg", "/img/logos/y.png"], "old is dropped");
    }

    #[test]
    fn a_failed_download_is_left_for_the_next_refresh() {
        let models = [model("a", Some("/img/logos/x.svg"))];
        let mut have = BTreeMap::new();
        fill(&models, &mut have, |_| None);
        assert!(have.is_empty());
        assert_eq!(missing(&models, &have), ["/img/logos/x.svg"]);
    }
}
