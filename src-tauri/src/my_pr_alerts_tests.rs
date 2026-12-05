use super::*;
use crate::forge::{ChecksStatus, ForgeItem};
use crate::github::failures::FailedJob;
use crate::my_pr_events::advance_stalled;

const NOW: i64 = 1_789_700_400_000; // 2026-09-18T03:00:00Z

fn pr(number: u64, created: &str, draft: bool) -> ForgeItem {
    ForgeItem { is_pr: true, draft, ..crate::forge::item(number, created, created, 0) }
}

fn states(list: &[(&str, ChecksStatus)]) -> HashMap<String, ChecksStatus> {
    list.iter().map(|(k, s)| (k.to_string(), *s)).collect()
}

#[test]
fn only_prs_past_the_limit_count_and_drafts_never_do() {
    let items = [
        pr(1, "2026-09-16T02:00:00Z", false), // 49 h
        pr(2, "2026-09-16T03:00:00Z", false), // exactly 48 h
        pr(3, "2026-09-16T04:00:00Z", false), // 47 h
        pr(4, "2026-09-10T00:00:00Z", true),
        pr(5, "ontem", false),
    ];
    let numbers: Vec<u64> = stalled(&items, NOW, 48).iter().map(|i| i.number).collect();
    assert_eq!(numbers, [1, 2]);
}

#[test]
fn a_stalled_pr_rings_once_and_again_after_it_stops_being_stalled() {
    let items = [pr(1, "2026-09-10T00:00:00Z", false)];
    let waiting = stalled(&items, NOW, 48);
    let (fresh, seen) = advance_stalled(&HashSet::new(), &waiting);
    assert_eq!(fresh.len(), 1, "already overdue at launch still counts");
    let (fresh, seen) = advance_stalled(&seen, &waiting);
    assert!(fresh.is_empty());
    let (_, seen) = advance_stalled(&seen, &[]);
    assert!(advance_stalled(&seen, &waiting).0.len() == 1, "reviewed, then waiting again");
}

#[test]
fn many_stalled_prs_become_one_summary_with_their_references() {
    let items: Vec<ForgeItem> = (1..=4).map(|n| pr(n, "2026-09-10T00:00:00Z", false)).collect();
    let all: Vec<&ForgeItem> = items.iter().collect();
    let [e] = &stalled_events(&all, NOW, false)[..] else { panic!("one summary") };
    assert_eq!((e.id.as_str(), e.title.as_str()), ("pr:stalled:summary", "4 PRs sem revisão"));
    assert_eq!(e.description, "o/r#1\no/r#2\no/r#3\no/r#4");
    assert!(e.link.is_empty());
}

#[test]
fn a_single_stalled_pr_says_how_long_and_links_to_it() {
    let items = [pr(7, "2026-09-16T00:00:00Z", false)];
    let all: Vec<&ForgeItem> = items.iter().collect();
    let [e] = &stalled_events(&all, NOW, false)[..] else { panic!("one alert") };
    assert_eq!((e.id.as_str(), e.tag.as_str(), e.organizer.as_str()), ("pr:stalled:o/r#7", "stalled", "o/r#7"));
    assert_eq!(e.description, "Sem revisão há 51 h.");
    assert_eq!(e.start, "2026-09-16T00:00:00Z");
    assert_eq!(e.link, "https://github.com/o/r/issues/7");
    assert_eq!(stalled_events(&all, NOW, true)[0].description, "No review for 51 h.");
}

#[test]
fn the_first_stalled_reading_only_seeds() {
    let items = [pr(1, "2026-09-10T00:00:00Z", false), pr(2, "2026-09-10T00:00:00Z", false)];
    let waiting = stalled(&items, NOW, 48);
    let (fresh, seen) = stalled_round(None, &waiting);
    assert!(fresh.is_empty(), "PRs already waiting at launch are not news");
    let urls: HashSet<String> = waiting.iter().map(|i| i.url.clone()).collect();
    assert_eq!((seen.len(), &seen), (2, &urls), "both are remembered for the next reading");
    let later = [pr(1, "2026-09-10T00:00:00Z", false), pr(3, "2026-09-10T00:00:00Z", false)];
    let (fresh, _) = stalled_round(Some(&seen), &stalled(&later, NOW, 48));
    assert_eq!(fresh.iter().map(|i| i.number).collect::<Vec<_>>(), [3], "only the new one rings");
}

#[test]
fn the_first_ci_reading_only_seeds() {
    let now = states(&[("o/r#1", ChecksStatus::Failure)]);
    assert!(newly_failing(None, &now).is_empty());
}

#[test]
fn a_ci_that_turns_red_rings_once_and_again_after_it_recovers() {
    let green = states(&[("o/r#1", ChecksStatus::Success), ("o/r#2", ChecksStatus::Running)]);
    let red = states(&[("o/r#1", ChecksStatus::Failure), ("o/r#2", ChecksStatus::Failure)]);
    assert_eq!(newly_failing(Some(&green), &red), ["o/r#1", "o/r#2"]);
    assert!(newly_failing(Some(&red), &red).is_empty(), "still red is not news");
    let fixed = states(&[("o/r#1", ChecksStatus::Running), ("o/r#2", ChecksStatus::Success)]);
    assert!(newly_failing(Some(&red), &fixed).is_empty());
    assert_eq!(newly_failing(Some(&fixed), &red).len(), 2);
}

#[test]
fn a_pr_that_first_shows_up_already_red_counts_as_new() {
    let prev = states(&[("o/r#1", ChecksStatus::Success)]);
    let now = states(&[("o/r#1", ChecksStatus::Success), ("o/r#9", ChecksStatus::Failure)]);
    assert_eq!(newly_failing(Some(&prev), &now), ["o/r#9"]);
}

#[test]
fn a_status_that_did_not_answer_keeps_its_last_value_and_closed_prs_are_forgotten() {
    let prev = states(&[("o/r#1", ChecksStatus::Failure), ("o/r#2", ChecksStatus::Failure)]);
    let now = states(&[("o/r#3", ChecksStatus::Success)]);
    let listed: HashSet<&str> = ["o/r#1", "o/r#3"].into_iter().collect();
    let next = remember(Some(&prev), now, &listed);
    assert_eq!(next, states(&[("o/r#1", ChecksStatus::Failure), ("o/r#3", ChecksStatus::Success)]));
    assert!(newly_failing(Some(&next), &states(&[("o/r#1", ChecksStatus::Failure)])).is_empty());
}

#[test]
fn a_ci_alert_names_the_pr_and_opens_it() {
    let e = ci_event(&pr(12, "2026-09-10T00:00:00Z", false), &[], false);
    assert_eq!((e.id.as_str(), e.tag.as_str(), e.title.as_str()), ("pr:ci:o/r#12", "ci", "item 12"));
    assert_eq!((e.organizer.as_str(), e.link.as_str()), ("o/r#12", "https://github.com/o/r/issues/12"));
    assert_eq!(e.description, "O CI falhou neste pull request.");
    assert!(e.attachments.is_empty());
}

#[test]
fn a_ci_alert_lists_the_failed_jobs_and_the_step_that_broke() {
    let job = |id, name: &str, step: Option<&str>| FailedJob {
        id,
        name: name.into(),
        url: format!("https://github.com/o/r/runs/{id}"),
        step: step.map(String::from),
    };
    let jobs = [job(1, "build", Some("Run tests")), job(2, "lint", None)];
    let e = ci_event(&pr(12, "2026-09-10T00:00:00Z", false), &jobs, false);
    assert_eq!(e.description, "2 falhou: build, lint.");
    let shown: Vec<(&str, &str)> = e.attachments.iter().map(|a| (a.title.as_str(), a.url.as_str())).collect();
    assert_eq!(
        shown,
        [("build · Run tests", "https://github.com/o/r/runs/1"), ("lint", "https://github.com/o/r/runs/2")]
    );
    assert_eq!(ci_event(&pr(1, "", false), &jobs[1..], true).description, "1 failed: lint.");
}

#[test]
fn the_switches_default_on_at_48_hours_and_survive_a_restart() {
    let dir = std::env::temp_dir().join(format!("canto-my-pr-alerts-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let _ = std::fs::remove_file(dir.join(FILE));
    assert_eq!(MyPrAlerts::load(&dir).get(), Config::default());
    MyPrAlerts::load(&dir).set(Config { ci: false, stalled_hours: 24, mentions: false, ..Config::default() }).unwrap();
    assert_eq!(
        MyPrAlerts::load(&dir).get(),
        Config { ci: false, stalled_hours: 24, mentions: false, ..Config::default() }
    );
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn an_absurd_wait_is_clamped_and_a_file_missing_fields_keeps_the_defaults() {
    let dir = std::env::temp_dir().join(format!("canto-my-pr-alerts-clamp-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let alerts = MyPrAlerts::load(&dir);
    assert_eq!(alerts.set(Config { stalled_hours: 0, ..Config::default() }).unwrap().stalled_hours, 1);
    assert_eq!(alerts.set(Config { stalled_hours: 99_999, ..Config::default() }).unwrap().stalled_hours, 336);
    std::fs::write(dir.join(FILE), r#"{"ci":false}"#).unwrap();
    assert_eq!(MyPrAlerts::load(&dir).get(), Config { ci: false, ..Config::default() });
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn a_pr_that_turns_green_after_being_red_rings_once() {
    let before =
        states(&[("o/r#1", ChecksStatus::Failure), ("o/r#2", ChecksStatus::Running), ("o/r#3", ChecksStatus::Success)]);
    let after =
        states(&[("o/r#1", ChecksStatus::Success), ("o/r#2", ChecksStatus::Success), ("o/r#3", ChecksStatus::Success)]);
    assert!(newly_passing(None, &after).is_empty(), "the first reading only seeds");
    assert_eq!(newly_passing(Some(&before), &after), ["o/r#1"], "only a red one that got fixed counts");
    assert!(newly_passing(Some(&after), &after).is_empty());
}

#[test]
fn the_green_alert_and_the_review_request_carry_the_tags_the_pop_up_groups_by() {
    let item = pr(7, "2026-09-16T00:00:00Z", false);
    let ok = ci_pass_event(&item, true);
    assert_eq!(
        (ok.id.as_str(), ok.tag.as_str(), ok.link.as_str()),
        ("pr:ci-pass:o/r#7", "ci-pass", "https://github.com/o/r/issues/7")
    );
    let ask = crate::my_pr_events::review_event(&item, false);
    assert_eq!((ask.id.as_str(), ask.tag.as_str()), ("pr:review:o/r#7", "review"));
}
