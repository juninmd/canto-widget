//! How the call to Canto is written for whoever runs it: straight, by a Unix shell, by `cmd.exe`, or by the status line
//! of Claude Code on Windows, which may be Git Bash or PowerShell and doesn't say which.
use std::path::Path;

use crate::agents::note::{Event, FLAG};

/// Characters no shell reads as anything but themselves.
fn plain(s: &str) -> bool {
    s.chars().all(|c| c.is_ascii_alphanumeric() || "/:._~-".contains(c))
}

fn sh(program: &str) -> String {
    if plain(program) {
        return program.into();
    }
    format!("'{}'", program.replace('\'', r"'\''"))
}

pub fn args(id: &str, event: Event) -> [String; 3] {
    [FLAG.into(), id.into(), event.word().into()]
}

/// For a tool that hands the line to the system's shell.
pub fn line(program: &Path, id: &str, event: Event, windows: bool) -> String {
    let program = program.to_string_lossy();
    let program = if windows { format!("\"{program}\"") } else { sh(&program) };
    format!("{program} {}", args(id, event).join(" "))
}

/// Git Bash eats unquoted backslashes and PowerShell doesn't run a quoted path, so on Windows only a plain path with
/// forward slashes works in both. The short form of the path usually is one; a call through PowerShell is the way out.
pub fn status_line(program: &Path, id: &str, windows: bool) -> String {
    if !windows {
        return line(program, id, Event::Status, false);
    }
    let rest = args(id, Event::Status).join(" ");
    for path in [program.to_string_lossy().into_owned(), short(program).unwrap_or_default()] {
        let path = path.replace('\\', "/");
        if !path.is_empty() && plain(&path) {
            return format!("{path} {rest}");
        }
    }
    let path = program.to_string_lossy().replace('\\', "/").replace('\'', "''");
    format!("powershell -NoProfile -Command \"& '{path}' {rest}\"")
}

#[cfg(windows)]
fn short(path: &Path) -> Option<String> {
    use std::os::windows::ffi::OsStrExt;
    let wide: Vec<u16> = path.as_os_str().encode_wide().chain([0]).collect();
    let mut out = [0u16; 1024];
    // SAFETY: `wide` ends in a zero and outlives the call; `out` is written up to its own length.
    let n = unsafe {
        windows::Win32::Storage::FileSystem::GetShortPathNameW(windows::core::PCWSTR(wide.as_ptr()), Some(&mut out))
    } as usize;
    (n > 0 && n < out.len()).then(|| String::from_utf16_lossy(&out[..n]))
}

#[cfg(not(windows))]
fn short(_: &Path) -> Option<String> {
    None
}
