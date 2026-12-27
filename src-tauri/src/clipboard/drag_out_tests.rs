use super::*;

fn root(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-drag-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

#[test]
fn an_image_taken_out_is_readable_until_the_folder_is_wiped() {
    let root = root("wipe");
    let path = take_out(&root, b"png").unwrap();
    assert_eq!(std::fs::read(&path).unwrap(), b"png");
    assert!(path.is_absolute() && path.extension().unwrap() == "png");
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        let mode = std::fs::metadata(path.parent().unwrap()).unwrap().permissions().mode();
        assert_eq!(mode & 0o077, 0, "nobody else on the machine may list it");
    }
    wipe(&root);
    assert!(!path.exists());
    wipe(&root);
}

#[test]
fn locking_the_vault_takes_the_open_image_away() {
    let root = root("lock");
    let st = AppState::new(root.clone());
    st.create("uma senha bem longa").unwrap();
    let path = take_out(&root, b"png").unwrap();
    st.lock();
    assert!(!path.exists());
}

#[test]
fn the_cursor_carries_a_small_version() {
    let mut png = std::io::Cursor::new(Vec::new());
    image::RgbaImage::new(480, 270).write_to(&mut png, ImageFormat::Png).unwrap();
    let small = image::load_from_memory(&icon(png.get_ref()).unwrap()).unwrap();
    assert_eq!((small.width(), small.height()), (160, 90));
    assert!(icon(b"not a png").is_err());
}

#[test]
fn the_file_goes_away_on_its_own() {
    let root = root("expire");
    let path = take_out(&root, b"png").unwrap();
    expire(path.clone(), Duration::from_millis(20));
    let start = std::time::Instant::now();
    while path.exists() && start.elapsed() < Duration::from_secs(5) {
        std::thread::sleep(Duration::from_millis(10));
    }
    assert!(!path.exists());
    assert_eq!(LIFE, Duration::from_secs(120), "the time the docs promise");
}
