use super::*;
use std::io::{Read, Write};
use std::net::TcpListener;
use std::sync::mpsc;

const BASE: &str = "https://gitlab.acme.io";

fn raw(iid: u64, url: &str, full: &str) -> RawItem {
    serde_json::from_value(serde_json::json!({
        "iid": iid,
        "title": "t",
        "web_url": url,
        "created_at": "2026-09-01T00:00:00.000Z",
        "updated_at": "2026-09-02T00:00:00.000Z",
        "user_notes_count": 3,
        "work_in_progress": true,
        "references": { "full": full },
        "author": { "username": "ana" }
    }))
    .unwrap()
}

fn mr_request(page: u32) -> Request {
    Request { path: "merge_requests", params: vec![("page", page.to_string())] }
}

#[test]
fn an_mr_keeps_its_gitlab_reference_and_old_style_draft_flag() {
    let list = convert(
        BASE,
        &mr_request(1),
        vec![raw(12, "https://gitlab.acme.io/g/sub/p/-/merge_requests/12", "g/sub/p!12")],
        Some(1),
        false,
    );
    let it = &list.items[0];
    assert_eq!((it.repo.as_str(), it.reference.as_str(), it.number), ("g/sub/p", "g/sub/p!12", 12));
    assert!(it.is_pr && it.draft);
    assert_eq!((it.comments, it.author.as_str()), (3, "ana"));
}

#[test]
fn an_mr_with_conflicts_is_flagged_whichever_field_the_instance_sends() {
    let mr = |extra: serde_json::Value| {
        let mut v = serde_json::json!({ "iid": 1, "web_url": format!("{BASE}/g/p/-/merge_requests/1") });
        v.as_object_mut().unwrap().extend(extra.as_object().unwrap().clone());
        item(BASE, true, serde_json::from_value(v).unwrap()).unwrap()
    };
    assert!(mr(serde_json::json!({ "has_conflicts": true })).conflict, "older instances");
    assert!(mr(serde_json::json!({ "detailed_merge_status": "conflict" })).conflict);
    assert!(!mr(serde_json::json!({ "detailed_merge_status": "mergeable" })).conflict);
    let issue = serde_json::from_value(
        serde_json::json!({ "iid": 2, "web_url": format!("{BASE}/g/p/-/issues/2"), "has_conflicts": true }),
    );
    assert!(!item(BASE, false, issue.unwrap()).unwrap().conflict, "an issue never conflicts");
}

#[test]
fn links_off_the_configured_instance_are_dropped() {
    let evil = [
        "https://gitlab.acme.io.evil.com/g/p/-/issues/1",
        "javascript:alert(1)",
        "http://gitlab.acme.io/g/p/-/issues/1",
    ];
    let raws = evil.iter().map(|u| raw(1, u, "g/p#1")).collect();
    let issues = Request { path: "issues", params: vec![] };
    assert!(convert(BASE, &issues, raws, None, false).items.is_empty());
}

#[test]
fn without_x_total_show_more_still_appears_while_there_is_a_next_page() {
    let raws = (1..=3).map(|n| raw(n, "https://gitlab.acme.io/g/p/-/merge_requests/1", "g/p!1")).collect();
    assert_eq!(convert(BASE, &mr_request(2), raws, None, true).total, (PER_PAGE * 2 + 3) as u64);
    assert_eq!(convert(BASE, &mr_request(1), vec![], None, false).total, 0);
}

/// One-shot HTTP server: answers the first request with `reply` and hands back what it received.
fn serve(reply: &'static str) -> (String, mpsc::Receiver<String>) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let base = format!("http://{}", listener.local_addr().unwrap());
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        let (mut s, _) = listener.accept().unwrap();
        let mut buf = [0u8; 4096];
        let n = s.read(&mut buf).unwrap();
        s.write_all(reply.as_bytes()).unwrap();
        tx.send(String::from_utf8_lossy(&buf[..n]).to_string()).unwrap();
    });
    (base, rx)
}

fn account(base: String) -> Account {
    Account { base, token: Zeroizing::new("glpat-test-token-000000".into()), username: "ana".into() }
}

#[test]
fn a_redirect_is_not_followed_so_the_token_stays_on_the_instance() {
    let (base, rx) = serve("HTTP/1.1 302 Found\r\nLocation: https://evil.example/steal\r\nContent-Length: 0\r\n\r\n");
    let err = section(&account(base), Section::MyPrs, 1, &ForgeFilter::default()).unwrap_err();
    assert!(err.to_string().contains("redirecionou"), "{err}");
    let request = rx.recv().unwrap();
    assert!(
        request.contains("scope=created_by_me") && request.to_lowercase().contains("authorization: bearer glpat-test")
    );
}

#[test]
fn a_429_becomes_a_rate_limit_the_cache_can_wait_out() {
    let (base, _rx) = serve("HTTP/1.1 429 Too Many Requests\r\nRetry-After: 120\r\nContent-Length: 0\r\n\r\n");
    let before = now_ms();
    match section(&account(base), Section::MyPrs, 1, &ForgeFilter::default()) {
        Err(AppError::RateLimited { reset_at, message }) => {
            assert!(reset_at >= before + 120_000 && message.contains("2 min"), "{message}");
        }
        other => panic!("{:?}", other.map(|l| l.0.total)),
    }
}

#[test]
fn a_page_carries_the_total_and_the_quota_headers() {
    let (base, _rx) = serve(concat!(
        "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nX-Total: 512\r\n",
        "RateLimit-Remaining: 1999\r\nRateLimit-Reset: 1700000000\r\nContent-Length: 2\r\n\r\n[]"
    ));
    let (list, quota) = section(&account(base), Section::MyPrs, 1, &ForgeFilter::default()).unwrap();
    assert_eq!(list.total, 512);
    assert_eq!(quota, Some(Quota { remaining: 1999, reset_at: 1_700_000_000_000 }));
}

#[test]
fn merged_activity_drops_old_mrs_that_were_only_updated_in_the_window() {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let base = format!("http://{}", listener.local_addr().unwrap());
    let mr = |iid: u64, merged: &str| serde_json::json!({"iid": iid, "web_url": format!("{base}/g/p/-/merge_requests/{iid}"), "merged_at": merged});
    let body = serde_json::json!([mr(1, "2026-09-18T10:00:00.000Z"), mr(2, "2026-08-01T10:00:00.000Z")]).to_string();
    let reply = format!(
        "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nX-Total: 2\r\nContent-Length: {}\r\n\r\n{body}",
        body.len()
    );
    std::thread::spawn(move || {
        let (mut s, _) = listener.accept().unwrap();
        let mut buf = [0u8; 4096];
        let _ = s.read(&mut buf).unwrap();
        s.write_all(reply.as_bytes()).unwrap();
    });
    let (list, _) = mrs_since(&account(base), Activity::Merged, &Window::since("2026-09-18T03:00:00+00:00")).unwrap();
    assert_eq!((list.total, list.items.iter().map(|i| i.number).collect::<Vec<_>>()), (1, vec![1]));
}

#[test]
fn an_mr_carries_its_labels_and_description_snippet() {
    let mut v = serde_json::to_value(serde_json::json!({
        "iid": 4, "title": "t", "web_url": "https://gitlab.acme.io/g/p/-/merge_requests/4",
        "references": { "full": "g/p!4" }, "labels": ["ux", "backend"], "description": "  Moves\nthe cache  "
    }))
    .unwrap();
    v["author"] = serde_json::json!({ "username": "ana" });
    let it = item(BASE, true, serde_json::from_value(v).unwrap()).unwrap();
    assert_eq!(it.labels, ["ux", "backend"]);
    assert_eq!(it.snippet, "Moves the cache");
}

#[test]
fn an_mr_author_picture_must_come_from_the_instance_not_gravatar() {
    let mk = |avatar: &str| {
        let mut v = serde_json::json!({ "iid": 4, "title": "t", "web_url": "https://gitlab.acme.io/g/p/-/merge_requests/4", "references": { "full": "g/p!4" } });
        v["author"] = serde_json::json!({ "username": "ana", "avatar_url": avatar });
        item(BASE, true, serde_json::from_value(v).unwrap()).unwrap().author_avatar
    };
    assert_eq!(mk("https://gitlab.acme.io/uploads/a.png"), "https://gitlab.acme.io/uploads/a.png");
    assert_eq!(mk("https://secure.gravatar.com/avatar/1"), "");
}

/// Two pages of `created_by_me` MRs: page 1 announces a next page through `x-next-page`, page 2 is the last.
fn serve_two_mr_pages() -> String {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let base = format!("http://{}", listener.local_addr().unwrap());
    let own = base.clone();
    let mr = move |iid: u64| {
        serde_json::json!({
            "iid": iid, "title": "t", "web_url": format!("{own}/g/p/-/merge_requests/{iid}"),
            "created_at": "2026-09-01T00:00:00.000Z", "updated_at": "2026-09-02T00:00:00.000Z",
            "references": { "full": format!("g/p!{iid}") }, "author": { "username": "ana" }
        })
    };
    let reply = |headers: &str, body: String| {
        format!(
            "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nConnection: close\r\n{headers}Content-Length: {}\r\n\r\n{body}",
            body.len()
        )
    };
    let first = reply("X-Next-Page: 2\r\n", serde_json::json!([mr(1)]).to_string());
    let second = reply("X-Next-Page:\r\n", serde_json::json!([mr(31)]).to_string());
    std::thread::spawn(move || {
        for _ in 0..2 {
            let (mut s, _) = listener.accept().unwrap();
            let mut buf = [0u8; 4096];
            let n = s.read(&mut buf).unwrap();
            let asked = String::from_utf8_lossy(&buf[..n]);
            let body = if asked.contains("page=2") { &second } else { &first };
            s.write_all(body.as_bytes()).unwrap();
        }
    });
    base
}

#[test]
fn my_mrs_follows_the_next_page_so_an_mr_past_the_first_page_is_not_lost() {
    let mrs = work::my_mrs(&account(serve_two_mr_pages())).unwrap();
    assert_eq!(mrs.iter().map(|(i, _)| i.number).collect::<Vec<_>>(), [1, 31]);
}
