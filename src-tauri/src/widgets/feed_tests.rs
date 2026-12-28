use super::*;
use crate::strip::snapshot::reads;

fn cfg(items: &[&str], hidden: &[&str]) -> WidgetsConfig {
    let one = |id: &str, on: bool, items: &[&str]| serde_json::json!({ "id": id, "context": "blank", "items": items, "on": on });
    let list = serde_json::json!([one("a", true, items), one("b", false, hidden)]);
    let raw = serde_json::json!({ "current": "m", "arrangements": [{ "id": "m", "widgets": list }] });
    serde_json::from_value::<WidgetsConfig>(raw).unwrap().sanitized()
}

#[test]
fn only_what_a_widget_on_screen_shows_is_read() {
    let pill = pill_config(&cfg(&["cpu", "health"], &["market", "agenda"]));
    assert!(reads(&pill, "cpu") && reads(&pill, "health"));
    assert!(!reads(&pill, "market"), "the hidden widget's items cost nothing");
    assert_eq!(pill.mode, Mode::All, "no agenda on screen, no agenda read");
    assert!(!pill.canary && !pill.music);
}

#[test]
fn the_agenda_and_the_agents_come_with_the_day_reading() {
    for item in ["agenda", "event", "sessions", "usage"] {
        assert_eq!(pill_config(&cfg(&[item], &[])).mode, Mode::One, "{item}");
    }
    assert!(pill_config(&cfg(&["music"], &[])).music);
}

#[test]
fn a_widget_left_on_the_screen_does_not_hold_the_vault_open() {
    let calls = ["feed.rs", "sources.rs", "reads.rs", "reads_net.rs"];
    let sources =
        [include_str!("feed.rs"), include_str!("sources.rs"), include_str!("reads.rs"), include_str!("reads_net.rs")];
    for (name, src) in calls.iter().zip(sources) {
        for touching in [".touch()", ".read(|", ".mutate", "cmd_lists::token"] {
            assert!(!src.contains(touching), "{name} counts as use: {touching}");
        }
    }
}

#[test]
fn a_locked_vault_leaves_only_the_computer_and_the_world() {
    let mut now = Snapshot { cpu: 23.0, reviews: 3, tasks: 5, notices: 2, ..Default::default() };
    now.agents = Some(Default::default());
    hush(&mut now);
    assert_eq!(now, Snapshot { cpu: 23.0, ..Default::default() });
}
