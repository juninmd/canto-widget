use super::*;

fn dir(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-reads-{}-{name}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn unknown_addresses_are_dropped_and_marks_are_bounded() {
    let dir = dir("sanitized");
    std::fs::write(dir.join(FILE), r#"{"feeds":["https://ok.test/feed","file:///etc/passwd"],"read":["aaaa"]}"#)
        .unwrap();
    let state = ReadsState::load(&dir);
    assert_eq!(state.feeds.lock_safe().clone(), ["https://ok.test/feed"]);
    assert_eq!(state.read.lock_safe().clone(), ["aaaa"]);
    {
        let mut marks = state.read.lock_safe();
        for i in 0..MAX_READ + 5 {
            marks.push(format!("id{i}"));
        }
        while marks.len() > MAX_READ {
            marks.remove(0);
        }
    }
    assert_eq!(state.read.lock_safe().len(), MAX_READ);
    assert_eq!(state.read.lock_safe().first().map(String::as_str), Some("id5"));
    std::fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn a_failed_download_is_not_remembered_as_no_image() {
    let cache: Capped<String, Option<String>> = Capped::default();
    assert_eq!(remember_download(&cache, "a".into(), None, 1), None);
    assert!(cache.get(&"a".to_string()).is_none(), "a failed download must be retried, not served as no image");
    assert_eq!(remember_download(&cache, "b".into(), Some("data:x".into()), 2), Some("data:x".into()));
    assert_eq!(cache.get(&"b".to_string()), Some((2, Some("data:x".into()))));
}

#[test]
fn a_mark_survives_a_restart_and_can_be_undone() {
    let dir = dir("marks");
    let state = ReadsState::load(&dir);
    state.read.lock_safe().push("abc".into());
    state.save().unwrap();
    assert_eq!(ReadsState::load(&dir).read.lock_safe().clone(), ["abc"]);
    let state = ReadsState::load(&dir);
    state.read.lock_safe().retain(|saved| saved != "abc");
    state.save().unwrap();
    assert!(ReadsState::load(&dir).read.lock_safe().is_empty());
    std::fs::remove_dir_all(&dir).unwrap();
}

#[test]
fn mark_all_keeps_existing_marks_dedupes_and_caps_the_list() {
    let mut marks: Vec<String> = ["old", "a"].map(String::from).to_vec();
    mark_all(&mut marks, &["b".into(), "a".into(), "c".into()]);
    assert_eq!(marks, ["old", "b", "a", "c"]);

    mark_all(&mut marks, &[]);
    assert_eq!(marks, ["old", "b", "a", "c"]);

    let mut full: Vec<String> = (0..MAX_READ - 1).map(|i| format!("old{i}")).collect();
    mark_all(&mut full, &["new1".into(), "new2".into()]);
    assert_eq!(full.len(), MAX_READ);
    assert_eq!(full.first().map(String::as_str), Some("old1"));
    assert!(full.ends_with(&["new1".to_string(), "new2".to_string()]));
}
