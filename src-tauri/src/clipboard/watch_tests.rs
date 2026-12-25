use super::*;
use std::cell::Cell;

type Image = &'static str;

fn no_image() -> Option<(Image, [u8; 32])> {
    None
}

fn text(found: Option<Found<Image>>) -> Option<String> {
    match found {
        Some(Found::Text(t)) => Some(t),
        _ => None,
    }
}

fn copy(s: &str) -> impl FnOnce() -> Option<String> + '_ {
    move || Some(s.to_string())
}

#[test]
fn an_unreadable_copy_is_tried_once_not_on_every_tick() {
    let mut w = ClipWatch::default();
    let reads = Cell::new(0);
    for _ in 0..5 {
        let read = || {
            reads.set(reads.get() + 1);
            None
        };
        assert!(w.next(Some(6), || false, read, no_image).is_none());
    }
    assert_eq!(reads.get(), 1);
}

#[test]
fn new_text_is_returned_once_and_a_repeat_is_skipped() {
    let mut w = ClipWatch::default();
    assert_eq!(text(w.next(Some(1), || false, copy("fictício"), no_image)).as_deref(), Some("fictício"));
    assert!(w.next(Some(1), || false, copy("fictício"), no_image).is_none());
    assert!(w.next(Some(2), || false, copy("fictício"), no_image).is_none());
    assert_eq!(text(w.next(Some(3), || false, copy("outro"), no_image)).as_deref(), Some("outro"));
}

#[test]
fn concealed_content_is_never_read() {
    let mut w = ClipWatch::default();
    let image = || -> Option<(Image, [u8; 32])> { panic!("a secret must not be read") };
    assert!(w.next(Some(1), || true, || panic!("a secret must not be read"), image).is_none());
}

#[test]
fn without_a_counter_every_tick_reads_but_repeats_stay_out() {
    let mut w = ClipWatch::default();
    assert!(w.next(None, || false, copy("a"), no_image).is_some());
    assert!(w.next(None, || false, copy("a"), no_image).is_none());
}

#[test]
fn text_wins_when_a_copy_carries_both() {
    let mut w = ClipWatch::default();
    let found = w.next(Some(1), || false, copy("célula"), || -> Option<(Image, _)> { panic!("not needed") });
    assert_eq!(text(found).as_deref(), Some("célula"));
}

#[test]
fn an_image_is_returned_once_and_the_text_from_before_counts_as_new_again() {
    let mut w = ClipWatch::default();
    assert!(w.next(None, || false, copy("a"), no_image).is_some());
    assert!(matches!(w.next(None, || false, || None, || Some(("foto", [1; 32]))), Some(Found::Image("foto"))));
    assert!(w.next(None, || false, || None, || Some(("foto", [1; 32]))).is_none());
    assert_eq!(text(w.next(None, || false, copy("a"), no_image)).as_deref(), Some("a"));
}

#[test]
fn without_a_counter_an_image_that_stays_is_read_less_and_less() {
    let mut w = ClipWatch::default();
    let reads = Cell::new(0);
    for _ in 0..100 {
        w.next(
            None,
            || false,
            || None,
            || {
                reads.set(reads.get() + 1);
                Some(("foto", [1; 32]))
            },
        );
    }
    assert!((10..20).contains(&reads.get()), "read {} times in 100 ticks", reads.get());
    // Text ends the rest at once, and the next image is seen on the very next tick.
    assert!(w.next(None, || false, copy("a"), no_image).is_some());
    assert!(w.next(None, || false, || None, || Some(("outra", [2; 32]))).is_some());
}
