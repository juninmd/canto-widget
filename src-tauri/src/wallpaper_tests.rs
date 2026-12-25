use super::*;

#[test]
fn gsettings_quotes_and_escapes_are_undone() {
    assert_eq!(parse_gsettings("'file:///srv/a%20b.jpg'\n"), Some(PathBuf::from("/srv/a b.jpg")));
    assert_eq!(parse_gsettings("''\n"), None);
    assert_eq!(parse_gsettings("'https://example.com/a.jpg'"), None);
}

#[test]
fn folders_that_make_macos_ask_are_left_alone() {
    let home = Path::new("/Users/ana");
    assert!(asks_permission(Path::new("/Users/ana/Desktop/praia.heic"), home));
    assert!(!asks_permission(Path::new("/Users/ana/Pictures/praia.heic"), home));
    assert!(!asks_permission(Path::new("/System/Library/Desktop Pictures/Sonoma.heic"), home));
}

#[test]
fn the_stamp_follows_the_content_and_hides_the_path() {
    let dir = std::env::temp_dir().join(format!("canto-wallpaper-{}", std::process::id()));
    std::fs::create_dir_all(&dir).unwrap();
    let file = dir.join("fundo.png");
    std::fs::write(&file, b"um").unwrap();
    let first = stamp(&file).unwrap();
    assert_eq!(first, stamp(&file).unwrap());
    assert!(first.len() == 16 && !first.contains("fundo"));
    std::fs::write(&file, b"outro").unwrap();
    assert_ne!(first, stamp(&file).unwrap());
    std::fs::write(&file, b"").unwrap();
    assert_eq!(stamp(&file), None);
    assert_eq!(stamp(&dir), None);
    std::fs::remove_dir_all(&dir).unwrap();
}
