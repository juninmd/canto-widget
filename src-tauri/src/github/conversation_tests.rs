use super::*;
use serde_json::json;

fn raw(v: serde_json::Value) -> Raw {
    serde_json::from_value(v).unwrap()
}

#[test]
fn general_and_inline_comments_merge_oldest_first() {
    let general = vec![raw(
        json!({ "id": 2, "html_url": "https://github.com/a/b/pull/1#issuecomment-2", "body": "ok", "created_at": "2026-11-02T10:00:00Z", "user": { "login": "ana" } }),
    )];
    let inline = vec![raw(
        json!({ "id": 1, "html_url": "https://github.com/a/b/pull/1#discussion_r1", "body": "e se vier vazio?", "created_at": "2026-11-01T10:00:00Z", "user": { "login": "bia" }, "path": "src/a.ts", "line": 12, "diff_hunk": "@@ -1 +1 @@\n-a\n+b" }),
    )];
    let got = merge(general, inline);
    assert_eq!(got.iter().map(|c| c.id).collect::<Vec<_>>(), [1, 2]);
    assert_eq!((got[0].path.as_str(), got[0].line), ("src/a.ts", 12));
    assert_eq!((got[1].path.as_str(), got[1].line), ("", 0));
}

#[test]
fn links_outside_github_are_dropped() {
    let evil = raw(
        json!({ "id": 1, "html_url": "https://evil.example/x", "body": "x", "created_at": "2026-11-01T10:00:00Z" }),
    );
    assert!(merge(vec![evil], vec![]).is_empty());
}

#[test]
fn bots_are_marked_and_a_reply_leaves_the_diff_to_its_thread() {
    let bot = raw(
        json!({ "id": 1, "html_url": "https://github.com/a/b/pull/1#c", "body": "cobertura", "created_at": "2026-11-01T10:00:00Z", "user": { "login": "ci[bot]", "type": "Bot" } }),
    );
    let reply = raw(
        json!({ "id": 2, "html_url": "https://github.com/a/b/pull/1#r2", "body": "feito", "created_at": "2026-11-01T11:00:00Z", "user": { "login": "ana" }, "path": "a.ts", "original_line": 9, "diff_hunk": "+x", "in_reply_to_id": 1 }),
    );
    let got = merge(vec![bot], vec![reply]);
    assert!(got[0].bot && !got[1].bot);
    assert!(got[1].reply && got[1].hunk.is_empty());
    assert_eq!(got[1].line, 9);
}

#[test]
fn the_diff_keeps_only_its_last_lines_and_a_long_body_is_cut() {
    let hunk: String = (0..20).map(|i| format!("+l{i}\n")).collect();
    let long = "ação ".repeat(600);
    let c = raw(
        json!({ "id": 1, "html_url": "https://github.com/a/b/pull/1#r1", "body": long, "created_at": "2026-11-01T10:00:00Z", "path": "a.ts", "line": 3, "diff_hunk": hunk }),
    );
    let got = merge(vec![], vec![c]);
    assert_eq!(got[0].hunk.lines().count(), MAX_HUNK_LINES);
    assert!(got[0].hunk.ends_with("+l19"));
    assert!(got[0].body.chars().count() <= MAX_BODY);
}

#[test]
fn an_inline_thread_is_addressed_by_its_first_comment_and_a_general_comment_has_none() {
    let first = raw(
        json!({ "id": 10, "html_url": "https://github.com/a/b/pull/1#r10", "body": "?", "created_at": "2026-11-01T10:00:00Z", "path": "a.ts", "line": 3, "diff_hunk": "+x" }),
    );
    let reply = raw(
        json!({ "id": 11, "html_url": "https://github.com/a/b/pull/1#r11", "body": "!", "created_at": "2026-11-01T11:00:00Z", "path": "a.ts", "line": 3, "in_reply_to_id": 10 }),
    );
    let general = raw(
        json!({ "id": 12, "html_url": "https://github.com/a/b/pull/1#c12", "body": "ok", "created_at": "2026-11-01T12:00:00Z" }),
    );
    let got = merge(vec![general], vec![first, reply]);
    assert_eq!(got.iter().map(|c| c.thread.as_str()).collect::<Vec<_>>(), ["10", "10", ""]);
    assert!(got.iter().all(|c| !c.resolvable && !c.resolved));
}

/// A page source over `total` comments, 100 per page, oldest first, as GitHub serves them.
fn comments(total: u64) -> impl FnMut(u32) -> Result<Vec<Raw>> {
    move |n| {
        let start = (n as u64 - 1) * 100;
        Ok((start..total.min(start + 100))
            .map(|i| {
                let at = format!("2026-11-01T{:02}:{:02}:00Z", i / 60, i % 60);
                raw(json!({ "id": i + 1, "html_url": format!("https://github.com/a/b/pull/1#issuecomment-{}", i + 1), "body": "x", "created_at": at }))
            })
            .collect())
    }
}

#[test]
fn a_conversation_past_one_page_keeps_its_newest_comment() {
    let got = merge(fetch_pages(comments(101)).unwrap(), vec![]);
    assert_eq!(got.len(), 101);
    assert_eq!(got.last().map(|c| c.id), Some(101));
}

#[test]
fn a_full_last_page_costs_one_empty_request_and_no_more() {
    let calls = std::cell::Cell::new(0);
    let got = fetch_pages(|n| {
        calls.set(calls.get() + 1);
        comments(100)(n)
    })
    .unwrap();
    assert_eq!((got.len(), calls.get()), (100, 2));
}

#[test]
fn paging_stops_at_the_page_cap_on_an_endless_conversation() {
    let calls = std::cell::Cell::new(0);
    let got = fetch_pages(|n| {
        calls.set(calls.get() + 1);
        comments(u64::MAX)(n)
    })
    .unwrap();
    assert_eq!((got.len(), calls.get()), (MAX_PAGES as usize * PER_PAGE, MAX_PAGES as usize));
}
