//! Source guards for two recurring backend things: disk I/O on sync Tauri commands and
//! hardcoded pt-BR text inside `AppError::Config` / `AppError::Format`.
use std::fs;
use std::path::{Path, PathBuf};

fn rust_sources(dir: &Path, out: &mut Vec<PathBuf>) {
    for entry in fs::read_dir(dir).unwrap() {
        let path = entry.unwrap().path();
        if path.is_dir() {
            rust_sources(&path, out);
        } else if path.extension().is_some_and(|ext| ext == "rs")
            && !path.file_name().unwrap().to_string_lossy().contains("tests")
        {
            out.push(path);
        }
    }
}

fn source_root() -> PathBuf {
    Path::new(env!("CARGO_MANIFEST_DIR")).join("src")
}

/// Drops inline `#[cfg(test)] mod ...` from a production file before scanning it.
fn without_test_modules(src: &str) -> &str {
    let mut offset = 0;
    while let Some(pos) = src[offset..].find("#[cfg(test)]") {
        let at = offset + pos;
        let mut rest = src[at..].trim_start();
        rest = rest.strip_prefix("#[cfg(test)]").unwrap_or(rest).trim_start();
        if rest.starts_with("#[path") {
            if let Some(end) = rest.find(']') {
                rest = rest[end + 1..].trim_start();
            }
        }
        if rest.starts_with("mod ") {
            return &src[..at];
        }
        offset = at + 1;
    }
    src
}

fn matching(src: &str, open: usize, open_ch: char, close_ch: char) -> Option<usize> {
    let bytes = src.as_bytes();
    let (mut depth, mut i, mut in_str, mut in_char, mut esc, mut line_comment) = (0, open, false, false, false, false);
    while i < bytes.len() {
        let c = bytes[i] as char;
        if line_comment {
            if c == '\n' {
                line_comment = false;
            }
            i += 1;
            continue;
        }
        if in_str {
            if esc {
                esc = false;
            } else if c == '\\' {
                esc = true;
            } else if c == '"' {
                in_str = false;
            }
            i += 1;
            continue;
        }
        if in_char {
            if esc {
                esc = false;
            } else if c == '\\' {
                esc = true;
            } else if c == '\'' {
                in_char = false;
            }
            i += 1;
            continue;
        }
        if c == '/' && i + 1 < bytes.len() && bytes[i + 1] as char == '/' {
            line_comment = true;
            i += 2;
            continue;
        }
        match c {
            '"' => in_str = true,
            '\'' => in_char = true,
            x if x == open_ch => depth += 1,
            x if x == close_ch => {
                depth -= 1;
                if depth == 0 {
                    return Some(i);
                }
            }
            _ => {}
        }
        i += 1;
    }
    None
}

fn plain_command_bodies(src: &str) -> Vec<(String, String)> {
    let mut out = Vec::new();
    let mut offset = 0;
    while let Some(pos) = src[offset..].find("#[tauri::command]") {
        let at = offset + pos;
        offset = at + "#[tauri::command]".len();
        let after_attr = src[offset..].trim_start();
        let maybe_fn = if let Some(rest) = after_attr.strip_prefix("pub ") {
            let rest = rest.trim_start();
            rest.strip_prefix("fn ")
        } else if after_attr.starts_with("async ") {
            continue;
        } else {
            after_attr.strip_prefix("fn ")
        };
        if let Some(after_fn) = maybe_fn {
            let after_fn = after_fn.trim_start();
            let name: String = after_fn.chars().take_while(|c| c.is_alphanumeric() || *c == '_').collect();
            let rel = src[offset..].find('{').unwrap_or(0);
            let open = offset + rel;
            let close = matching(src, open, '{', '}').unwrap_or(src.len() - 1);
            out.push((name, src[open..=close].to_string()));
        }
    }
    out
}

const DISK_IO: [&str; 14] = [
    "std::fs::",
    "fs::read",
    "fs::write",
    "File::",
    "OpenOptions",
    "store::",
    "read_json",
    "write_json",
    "write_bytes_atomic",
    "read_capped",
    "save_sealed",
    ".sealed(",
    "backup::",
    "transcript_dir",
];

fn disk_violations(src: &str) -> Vec<String> {
    plain_command_bodies(without_test_modules(src))
        .into_iter()
        .filter(|(_, body)| DISK_IO.iter().any(|hint| body.contains(hint)))
        .map(|(name, _)| name)
        .collect()
}

#[test]
fn no_sync_tauri_command_does_disk_io_on_the_main_thread() {
    let mut files = Vec::new();
    rust_sources(&source_root(), &mut files);
    let mut bad = Vec::new();
    for path in files {
        let src = fs::read_to_string(&path).unwrap();
        for name in disk_violations(&src) {
            bad.push(format!("{}:{name}", path.display()));
        }
    }
    assert!(bad.is_empty(), "sync Tauri commands touching disk: {bad:?}");
    assert!(disk_violations("fn x() { #[allow(dead_code)] fn y() {} }").is_empty());
    assert_eq!(
        disk_violations("#[tauri::command]\npub fn old() -> Vec<u8> { std::fs::read(\"x\").unwrap() }"),
        ["old"]
    );
    assert!(disk_violations("#[tauri::command(async)]\npub fn off() -> Vec<u8> { std::fs::read(\"x\").unwrap() }")
        .is_empty());
    assert!(disk_violations("#[tauri::command]\npub async fn off() -> Vec<u8> { std::fs::read(\"x\").unwrap() }")
        .is_empty());
}

/// Removes any `lang::tr(...)`/`tr(...)` call from an expression.
fn strip_localized_calls(expr: &str) -> String {
    let chars: Vec<char> = expr.chars().collect();
    let mut out = String::new();
    let mut i = 0;
    while i < chars.len() {
        let starts_tr = chars[i] == 't'
            && i + 1 < chars.len()
            && (chars[i + 1] == 'r')
            && (i == 0 || !(chars[i - 1].is_alphanumeric() || chars[i - 1] == '_'))
            && {
                let mut j = i + 2;
                while j < chars.len() && chars[j].is_whitespace() {
                    j += 1;
                }
                j < chars.len() && chars[j] == '('
            };
        if starts_tr {
            let mut j = i + 2;
            while j < chars.len() && chars[j].is_whitespace() {
                j += 1;
            }
            let open = j;
            let mut depth = 0;
            let mut in_str = false;
            let mut esc = false;
            while j < chars.len() {
                let c = chars[j];
                if in_str {
                    if esc {
                        esc = false;
                    } else if c == '\\' {
                        esc = true;
                    } else if c == '"' {
                        in_str = false;
                    }
                } else {
                    match c {
                        '"' => in_str = true,
                        '(' => depth += 1,
                        ')' => {
                            depth -= 1;
                            if depth == 0 && j >= open {
                                j += 1;
                                break;
                            }
                        }
                        _ => {}
                    }
                }
                j += 1;
            }
            i = j;
            continue;
        }
        out.push(chars[i]);
        i += 1;
    }
    out
}

fn string_literals(s: &str) -> Vec<String> {
    let chars: Vec<char> = s.chars().collect();
    let mut out = Vec::new();
    let mut i = 0;
    while i < chars.len() {
        if chars[i] == '"' {
            i += 1;
            let mut lit = String::new();
            while i < chars.len() {
                if chars[i] == '\\' && i + 1 < chars.len() {
                    lit.push(chars[i + 1]);
                    i += 2;
                } else if chars[i] == '"' {
                    i += 1;
                    break;
                } else {
                    lit.push(chars[i]);
                    i += 1;
                }
            }
            out.push(lit);
        } else {
            i += 1;
        }
    }
    out
}

/// Removes `{placeholder}` parts; returns whether the literal carries ordinary words.
fn has_words(lit: &str) -> bool {
    let mut outside = String::new();
    let mut depth = 0;
    for c in lit.chars() {
        match c {
            '{' => depth += 1,
            '}' => depth = (depth - 1).max(0),
            _ if depth == 0 && c.is_alphabetic() => outside.push(c),
            _ => {}
        }
    }
    outside.chars().count() >= 2
}

fn unlocalized_literal(expr: &str) -> Option<String> {
    let rest = strip_localized_calls(expr);
    string_literals(&rest).into_iter().find(|lit| has_words(lit))
}

fn i18n_violations(src: &str) -> Vec<String> {
    let src = without_test_modules(src);
    let mut out = Vec::new();
    for marker in ["AppError::Config(", "AppError::Format("] {
        let mut offset = 0;
        while let Some(pos) = src[offset..].find(marker) {
            let open = offset + pos + marker.len() - 1;
            let close = match matching(src, open, '(', ')') {
                Some(c) => c,
                None => break,
            };
            let expr = &src[open + 1..close];
            if let Some(lit) = unlocalized_literal(expr) {
                out.push(format!("{marker}{expr}: {lit}"));
            }
            offset = close + 1;
        }
    }
    out
}

#[test]
fn no_hardcoded_error_text_escapes_lang_tr() {
    let mut files = Vec::new();
    rust_sources(&source_root(), &mut files);
    let mut bad = Vec::new();
    for path in files {
        let src = fs::read_to_string(&path).unwrap();
        for hit in i18n_violations(&src) {
            bad.push(format!("{}: {hit}", path.display()));
        }
    }
    assert!(bad.is_empty(), "unlocalized AppError text: {bad:?}");
    assert!(unlocalized_literal("\"pasta inválida\".into()").is_some());
    assert!(unlocalized_literal("crate::lang::tr(\"pasta inválida\", \"invalid folder\").into()").is_none());
    assert!(unlocalized_literal("format!(\"{}: {bad}\", crate::lang::tr(\"erro\", \"error\"))").is_none());
}
