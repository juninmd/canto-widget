use super::*;
use std::os::unix::fs::PermissionsExt;

fn mode(p: &Path) -> u32 {
    std::fs::symlink_metadata(p).unwrap().permissions().mode() & 0o777
}

fn tmpdir(name: &str) -> std::path::PathBuf {
    let d = std::env::temp_dir().join(format!("canto-perms-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&d);
    std::fs::create_dir_all(&d).unwrap();
    d
}

fn chmod(p: &Path, m: u32) {
    std::fs::set_permissions(p, std::fs::Permissions::from_mode(m)).unwrap();
}

#[test]
fn loose_folder_and_files_become_owner_only() {
    let dir = tmpdir("loose");
    let vault = dir.join("vault.json");
    let github = dir.join("github.json");
    std::fs::write(&vault, b"{}").unwrap();
    std::fs::write(&github, b"{}").unwrap();
    chmod(&vault, 0o644);
    chmod(&github, 0o640);
    chmod(&dir, 0o755);
    assert_eq!(tighten(&dir), 3);
    assert_eq!((mode(&dir), mode(&vault), mode(&github)), (0o700, 0o600, 0o600));
    assert_eq!(tighten(&dir), 0, "a second pass found something to fix");
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn a_read_only_file_is_tightened_without_failing() {
    let dir = tmpdir("ro");
    let f = dir.join("desbloqueios.json");
    std::fs::write(&f, b"[]").unwrap();
    chmod(&f, 0o444);
    tighten(&dir);
    assert_eq!(mode(&f), 0o600);
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn already_private_entries_are_left_as_they_are() {
    let dir = tmpdir("private");
    chmod(&dir, 0o700);
    let f = dir.join("vault.json");
    std::fs::write(&f, b"{}").unwrap();
    chmod(&f, 0o400);
    assert_eq!(tighten(&dir), 0);
    assert_eq!(mode(&f), 0o400, "an owner-only file was widened");
    let _ = std::fs::remove_dir_all(&dir);
}

#[test]
fn symlinks_and_subfolders_are_not_followed() {
    let dir = tmpdir("links");
    chmod(&dir, 0o700);
    let outside = tmpdir("links-outside").join("shared.txt");
    std::fs::write(&outside, b"x").unwrap();
    chmod(&outside, 0o644);
    std::os::unix::fs::symlink(&outside, dir.join("link.json")).unwrap();
    let sub = dir.join("backups");
    std::fs::create_dir(&sub).unwrap();
    chmod(&sub, 0o755);
    assert_eq!(tighten(&dir), 0);
    assert_eq!(mode(&outside), 0o644, "followed a symlink out of the folder");
    let _ = std::fs::remove_dir_all(&dir);
    let _ = std::fs::remove_dir_all(outside.parent().unwrap());
}

#[test]
fn a_missing_folder_is_not_an_error() {
    let dir = std::env::temp_dir().join(format!("canto-perms-missing-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    assert_eq!(tighten(&dir), 0);
}
