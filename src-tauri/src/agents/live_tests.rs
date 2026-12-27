use super::super::Tool;
use super::*;

const NOW: i64 = 1_000 * MIN;

fn note(event: Event, at: i64) -> Note {
    Note { account: "a".into(), event, session: "s".into(), project: "loja-web".into(), at, meters: Vec::new() }
}

fn states(live: &Live, now: i64) -> Vec<(State, bool)> {
    live.view(&[], now).sessions.iter().map(|s| (s.state, s.news)).collect()
}

#[test]
fn a_wait_is_news_until_the_person_answers_in_the_terminal() {
    let live = Live::default();
    live.hear(note(Event::Prompt, NOW), NOW);
    assert_eq!(states(&live, NOW), [(State::Working, false)]);
    live.hear(note(Event::Waiting, NOW + 1), NOW + 1);
    assert_eq!(states(&live, NOW + 9 * MIN), [(State::Waiting, true)]);
    live.hear(note(Event::Tool, NOW + 2), NOW + 2);
    assert_eq!(states(&live, NOW + 2), [(State::Working, false)]);
}

#[test]
fn a_late_tool_word_never_brings_an_ended_answer_back() {
    let live = Live::default();
    live.hear(note(Event::Done, NOW), NOW);
    live.hear(note(Event::Tool, NOW + 1), NOW + 1);
    live.hear(note(Event::End, NOW + 2), NOW + 2);
    assert_eq!(states(&live, NOW + 2), [(State::Done, true)], "closing the terminal keeps the news too");
    assert_eq!(states(&live, NOW + 2 * MIN), [(State::Done, false)], "the pill said it for a minute");
    assert!(states(&live, NOW + 31 * MIN).is_empty());
}

#[test]
fn seen_silences_the_pill_and_the_next_wait_speaks_again() {
    let live = Live::default();
    live.hear(note(Event::Waiting, NOW), NOW);
    live.seen();
    assert_eq!(states(&live, NOW), [(State::Waiting, false)]);
    live.hear(note(Event::Waiting, NOW + 6_000), NOW + 6_000);
    assert_eq!(states(&live, NOW + 6_000), [(State::Waiting, false)], "the same wait, told twice");
    live.hear(note(Event::Tool, NOW + 7_000), NOW + 7_000);
    live.hear(note(Event::Waiting, NOW + 8_000), NOW + 8_000);
    assert_eq!(states(&live, NOW + 8_000), [(State::Waiting, true)]);
}

#[test]
fn a_word_left_while_canto_was_closed_is_not_news() {
    let live = Live::default();
    live.hear(note(Event::Waiting, NOW - 11 * MIN), NOW);
    assert!(states(&live, NOW).is_empty());
    live.hear(note(Event::Prompt, NOW), NOW);
    assert!(states(&live, NOW + 61 * MIN).is_empty(), "a session that died in silence leaves");
}

#[test]
fn who_waits_comes_first_then_the_newest() {
    let live = Live::default();
    for (session, event, at) in [("1", Event::Waiting, 0), ("2", Event::Done, 2), ("3", Event::Prompt, 1)] {
        live.hear(Note { session: session.into(), project: session.into(), ..note(event, NOW + at) }, NOW + 2);
    }
    let order: Vec<String> = live.view(&[], NOW + 2).sessions.into_iter().map(|s| s.project).collect();
    assert_eq!(order, ["1", "2", "3"]);
}

#[test]
fn a_window_that_renewed_is_not_shown_with_the_old_number() {
    let live = Live::default();
    let account = Account {
        id: "a".into(),
        tool: Tool::Claude,
        name: "pessoal".into(),
        folder: "/x".into(),
        url: String::new(),
        key: String::new(),
        on: true,
    };
    let meter = |resets_at| Meter { minutes: 300, used: Some(90.0), resets_at, ..Default::default() };
    live.hear(Note { meters: vec![meter(NOW + MIN), meter(0)], ..note(Event::Status, NOW - 60 * MIN) }, NOW);
    let shown = |now| live.view(std::slice::from_ref(&account), now).accounts[0].meters.len();
    assert_eq!((shown(NOW), shown(NOW + 2 * MIN)), (2, 1));

    live.measured("a", Err(crate::error::AppError::Config("caiu".into())), NOW);
    let after = live.view(&[account], NOW);
    assert_eq!(
        (after.accounts[0].meters.len(), after.accounts[0].error.as_str()),
        (2, "caiu"),
        "the last numbers stay"
    );
}
