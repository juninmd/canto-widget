use super::*;

fn track(title: &str, playing: bool) -> Option<Track> {
    Track::new(title, "Banda", playing, true)
}

#[test]
fn a_paused_track_stays_a_minute_to_be_resumed_and_then_leaves() {
    let music = Music::default();
    assert!(music.heard(track("Uma", true), 0));
    assert!(music.heard(track("Uma", false), 1_000), "the pill hears that it was paused");
    assert!(!music.current(PAUSED_MS - 1).unwrap().playing);
    assert!(music.current(PAUSED_MS).is_none());
}

#[test]
fn something_already_paused_when_canto_opens_is_not_news() {
    let music = Music::default();
    assert!(!music.heard(track("Uma", false), PAUSED_MS * 10));
    assert!(music.current(PAUSED_MS * 10).is_none());
}

#[test]
fn the_pill_is_told_only_when_what_it_shows_changes() {
    let music = Music::default();
    assert!(music.heard(track("Uma", true), 0));
    assert!(!music.heard(track("Uma", true), 2_000));
    assert!(music.heard(track("Outra", true), 4_000));
    assert!(music.heard(None, 6_000));
    assert!(!music.heard(None, 8_000));
}

#[test]
fn texts_from_other_programs_are_one_short_line_and_a_track_needs_a_title() {
    let t = Track::new("  Uma\n\u{7}música ", &"é".repeat(500), true, false).unwrap();
    assert_eq!((t.title.as_str(), t.artist.chars().count()), ("Uma música", TEXT_MAX));
    assert!(Track::new(" \n", "Banda", true, true).is_none());
}

#[test]
fn only_a_pill_that_would_show_the_track_asks_for_it() {
    let on = StripConfig { enabled: true, ..Default::default() };
    assert!(wanted(&on));
    for off in [
        StripConfig { enabled: false, ..on.clone() },
        StripConfig { mode: Mode::All, ..on.clone() },
        StripConfig { music: false, ..on },
    ] {
        assert!(!wanted(&off));
    }
}

/// A file from before this option gets it on, as a new install does.
#[test]
fn an_older_file_shows_music() {
    let cfg: StripConfig = serde_json::from_str(r#"{"enabled":true}"#).unwrap();
    assert!(cfg.music);
}
