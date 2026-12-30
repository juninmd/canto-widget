//! GitHub's merge queue, which only GraphQL knows about.
use serde_json::{json, Value};

use crate::forge::pr_meta::PrQueue;
use crate::github::{response, API};

/// Whether the base branch merges through a queue, and the PR's place in it. Best effort: a GraphQL refusal (a token
/// without access, a GitHub Enterprise without queues) just means no queue.
pub fn queue_info(http: &reqwest::blocking::Client, token: &str, repo: &str, number: u64) -> (bool, Option<PrQueue>) {
    let Some((owner, name)) = repo.split_once('/') else { return (false, None) };
    let query = "query($o: String!, $n: String!, $num: Int!) { repository(owner: $o, name: $n) { pullRequest(number: $num) { mergeQueue { id } mergeQueueEntry { position state } } } }";
    let sent = http
        .post(format!("{API}/graphql"))
        .bearer_auth(token)
        .json(&json!({ "query": query, "variables": { "o": owner, "n": name, "num": number } }))
        .send();
    let Ok(res) = sent else { return (false, None) };
    let Ok(answer) = response::<Value>(res) else { return (false, None) };
    parse_queue(&answer)
}

pub fn parse_queue(answer: &Value) -> (bool, Option<PrQueue>) {
    let pull = &answer["data"]["repository"]["pullRequest"];
    let queueable = pull["mergeQueue"].is_object();
    let entry = &pull["mergeQueueEntry"];
    let queue = entry.is_object().then(|| PrQueue {
        position: entry["position"].as_u64().unwrap_or(0) as u32,
        state: entry["state"].as_str().unwrap_or("queued").to_lowercase(),
    });
    (queueable || queue.is_some(), queue)
}
