//! Writes are owner-only, but a file another build or a hand copy left at 0644 stays so until rewritten.
use std::path::Path;

/// 0700 for the folder, 0600 for its own files; counts the fixes, skips what it can't fix, never follows a symlink.
#[cfg(unix)]
pub fn tighten(dir: &Path) -> usize {
    use std::os::unix::fs::PermissionsExt;
    let fix = |path: &Path, mode: u32| -> bool {
        let Ok(meta) = std::fs::symlink_metadata(path) else { return false };
        if meta.permissions().mode() & 0o077 == 0 {
            return false;
        }
        std::fs::set_permissions(path, std::fs::Permissions::from_mode(mode)).is_ok()
    };
    if !std::fs::symlink_metadata(dir).is_ok_and(|m| m.is_dir()) {
        return 0;
    }
    let mut fixed = usize::from(fix(dir, 0o700));
    let Ok(entries) = std::fs::read_dir(dir) else { return fixed };
    for entry in entries.flatten() {
        if entry.file_type().is_ok_and(|t| t.is_file()) && fix(&entry.path(), 0o600) {
            fixed += 1;
        }
    }
    fixed
}

/// Windows keeps the ACL inherited from the user profile; nothing to fix here.
#[cfg(not(unix))]
pub fn tighten(_dir: &Path) -> usize {
    0
}

#[cfg(all(test, unix))]
#[path = "store_perms_tests.rs"]
mod tests;
