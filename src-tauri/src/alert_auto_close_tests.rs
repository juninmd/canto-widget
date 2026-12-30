use super::*;

fn card(id: &str, events: &[&str]) -> CardSpec {
    CardSpec { id: id.into(), events: events.iter().map(|e| (*e).into()).collect() }
}

fn card_ids(cards: Vec<CardSpec>) -> Vec<String> {
    cards.into_iter().map(|c| c.id).collect()
}

#[test]
fn clearing_forgets_every_card_that_was_on_screen() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"]), card("alert:b", &["b"])]);
    state.clear();
    assert!(state.take_due(t0 + Duration::from_secs(10)).is_empty(), "a cleared card must never expire or log again");
    state.sync_at(t0 + Duration::from_secs(10), true, 5, false, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(11)).is_empty(), "a new card starts its own deadline");
}

#[test]
fn seconds_become_milliseconds_and_zero_or_disabled_never_closes() {
    assert_eq!(timeout_ms(true, 5), Some(5_000));
    assert_eq!(timeout_ms(true, 300), Some(300_000));
    assert_eq!(timeout_ms(false, 5), None, "the switch off disables auto-close");
    assert_eq!(timeout_ms(true, 0), None, "zero is treated as disabled, never an instant close");
    assert_eq!(timeout_ms(true, u64::MAX), Some(u64::MAX), "absurd values saturate instead of overflowing");
}

#[test]
fn sync_accepts_the_settings_and_rejects_bad_values() {
    assert!(valid(0, &[]));
    assert!(valid(300, &[card("alert:e1", &["e1"])]));
    assert!(!valid(MAX_SECONDS + 1, &[]));
    assert!(!valid(5, &[card("", &["e1"])]), "empty card id");
    assert!(!valid(5, &[card("c", &[""])]), "empty event id");
    assert!(!valid(5, &[card(&"x".repeat(MAX_ID + 1), &["e1"])]));
}

#[test]
fn a_card_closes_after_its_configured_seconds() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:e1", &["e1"])]);
    assert!(state.take_due(t0 + Duration::from_millis(4_999)).is_empty());
    let due = state.take_due(t0 + Duration::from_millis(5_000));
    assert_eq!(card_ids(due), ["alert:e1"]);
    assert!(state.take_due(t0 + Duration::from_millis(6_000)).is_empty(), "a card closes once, not every tick");
}

#[test]
fn each_card_keeps_its_own_deadline() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(2), true, 5, false, vec![card("alert:a", &["a"]), card("alert:b", &["b"])]);
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(5))), ["alert:a"]);
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(7))), ["alert:b"]);
}

#[test]
fn a_new_event_in_the_same_card_keeps_the_original_timer() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("github:acme#1", &["pr:ci:acme#1"])]);
    state.sync_at(
        t0 + Duration::from_secs(4),
        true,
        5,
        false,
        vec![card("github:acme#1", &["pr:ci:acme#1", "pr:approved:acme#1"])],
    );
    let due = state.take_due(t0 + Duration::from_secs(5));
    assert_eq!(due, vec![card("github:acme#1", &["pr:ci:acme#1", "pr:approved:acme#1"])]);
}

#[test]
fn a_card_closed_by_hand_is_not_closed_again() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"]), card("alert:b", &["b"])]);
    state.sync_at(t0 + Duration::from_secs(1), true, 5, false, vec![card("alert:b", &["b"])]);
    assert_eq!(
        card_ids(state.take_due(t0 + Duration::from_secs(5))),
        ["alert:b"],
        "the manually closed card stays gone"
    );
    assert!(state.take_due(t0 + Duration::from_secs(6)).is_empty());
}

#[test]
fn pausing_freezes_every_deadline_and_resumes_without_losing_time() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(1), true, 5, true, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(10)).is_empty(), "no card expires while paused");
    state.sync_at(t0 + Duration::from_secs(10), true, 5, false, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(13)).is_empty(), "9 s paused do not count");
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(14))), ["alert:a"]);
}

#[test]
fn a_card_arriving_while_paused_does_not_inherit_paused_time() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(1), true, 5, true, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(5), true, 5, true, vec![card("alert:a", &["a"]), card("alert:b", &["b"])]);
    state.sync_at(t0 + Duration::from_secs(10), true, 5, false, vec![card("alert:a", &["a"]), card("alert:b", &["b"])]);
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(14))), ["alert:a"]);
    assert!(state.take_due(t0 + Duration::from_secs(14)).is_empty());
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(15))), ["alert:b"]);
}

#[test]
fn turning_auto_close_off_and_on_starts_the_clock_fresh() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(3), false, 5, false, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(30)).is_empty(), "disabled never closes");
    state.sync_at(t0 + Duration::from_secs(30), true, 5, false, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(34)).is_empty(), "re-enabling must not expire instantly");
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(35))), ["alert:a"]);
}

#[test]
fn changing_the_duration_recomputes_from_the_card_birth() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 30, false, vec![card("alert:a", &["a"])]);
    state.sync_at(t0 + Duration::from_secs(4), true, 5, false, vec![card("alert:a", &["a"])]);
    assert_eq!(card_ids(state.take_due(t0 + Duration::from_secs(5))), ["alert:a"]);
}

#[test]
fn zero_seconds_with_the_switch_on_is_disabled() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    state.sync_at(t0, true, 0, false, vec![card("alert:a", &["a"])]);
    assert!(state.take_due(t0 + Duration::from_secs(60)).is_empty());
}

#[test]
fn a_grouped_card_returns_every_event_it_owns() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    let grouped = card("github:acme#1", &["pr:ci:acme#1", "pr:approved:acme#1"]);
    state.sync_at(t0, true, 5, false, vec![grouped.clone()]);
    assert_eq!(state.take_due(t0 + Duration::from_secs(5)), vec![grouped]);
}

#[test]
fn wait_plan_is_none_when_disabled_paused_or_empty() {
    let state = AutoCloseState::default();
    let t0 = Instant::now();
    assert_eq!(state.inner.lock_safe().next_wait(t0), None, "disabled sleeps until notified");
    state.sync_at(t0, true, 5, false, vec![card("alert:a", &["a"])]);
    assert_eq!(state.inner.lock_safe().next_wait(t0 + Duration::from_secs(1)), Some(Duration::from_secs(4)));
    state.sync_at(t0 + Duration::from_secs(1), true, 5, true, vec![card("alert:a", &["a"])]);
    assert_eq!(state.inner.lock_safe().next_wait(t0 + Duration::from_secs(1)), None, "paused waits");
    state.sync_at(t0 + Duration::from_secs(2), false, 5, false, vec![card("alert:a", &["a"])]);
    assert_eq!(state.inner.lock_safe().next_wait(t0 + Duration::from_secs(2)), None, "off waits");
    state.sync_at(t0 + Duration::from_secs(3), true, 5, false, vec![]);
    assert_eq!(state.inner.lock_safe().next_wait(t0 + Duration::from_secs(3)), None, "empty waits");
}

#[test]
fn a_disabled_watcher_stays_asleep_until_sync_enables_it() {
    let state = std::sync::Arc::new(AutoCloseState::default());
    let notifier = state.clone();
    let handle = std::thread::spawn(move || {
        std::thread::sleep(Duration::from_millis(30));
        notifier.sync_at(Instant::now(), true, 5, false, vec![card("alert:a", &["a"])]);
    });
    let started = Instant::now();
    state.wait_for_work(Instant::now(), Some(Duration::from_secs(2)));
    assert!(started.elapsed() < Duration::from_millis(500), "enabling must wake the sleeper at once");
    assert!(state.inner.lock_safe().next_wait(Instant::now()).is_some());
    handle.join().unwrap();
}
