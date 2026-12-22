use serde::{Deserialize, Serialize};
use std::path::{Path, PathBuf};

use crate::error::{AppError, Result};

const EXTENSIONS: [&str; 4] = ["txt", "md", "vtt", "srt"];
const PREVIEW_CHARS: usize = 400;
const MAX_FILES: usize = 50;
const MAX_BYTES: u64 = 5 * 1024 * 1024;
/// Opening the tab must not cost reading 50 whole files, so the preview only needs the beginning; search reads everything.
const PREVIEW_BYTES: u64 = 64 * 1024;

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
pub struct TranscriptSettings {
    #[serde(default)]
    pub dir: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct TranscriptMeta {
    pub name: String,
    pub modified_at: i64,
    pub size: u64,
    pub preview: String,
}

pub fn default_dir() -> PathBuf {
    documents_dir().join("Transcricoes")
}

fn documents_dir() -> PathBuf {
    #[cfg(target_os = "windows")]
    let base = std::env::var_os("USERPROFILE").map(PathBuf::from);
    #[cfg(not(target_os = "windows"))]
    let base = std::env::var_os("HOME").map(PathBuf::from);
    base.unwrap_or_else(|| PathBuf::from(".")).join("Documents")
}

/// Rejects any path that escapes `dir`: the name comes from the frontend and must never become an arbitrary path.
fn resolve_within(dir: &Path, name: &str) -> Result<PathBuf> {
    if name.contains('/') || name.contains(char::from(92)) || name.contains("..") {
        return Err(AppError::Config(crate::lang::tr("nome de arquivo inválido", "invalid file name").into()));
    }
    let base = dir.canonicalize().map_err(|_| AppError::NotFound)?;
    let target = base.join(name).canonicalize().map_err(|_| AppError::NotFound)?;
    if !target.starts_with(&base) {
        return Err(AppError::Config(
            crate::lang::tr("caminho fora da pasta de transcrições", "path outside the transcripts folder").into(),
        ));
    }
    Ok(target)
}

fn is_transcript(p: &Path) -> bool {
    p.extension().and_then(|e| e.to_str()).map(|e| EXTENSIONS.contains(&e.to_lowercase().as_str())).unwrap_or(false)
}

fn mtime_ms(meta: &std::fs::Metadata) -> i64 {
    meta.modified()
        .ok()
        .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
        .map(|d| d.as_millis() as i64)
        .unwrap_or(0)
}

/// Subtitles become running text: numbering, timestamps and the WEBVTT header are stripped.
pub fn clean_subtitles(raw: &str) -> String {
    let trimmed: Vec<&str> = raw.lines().map(str::trim).collect();
    let mut lines = Vec::new();
    for (i, &t) in trimmed.iter().enumerate() {
        if t.is_empty() || t == "WEBVTT" || t.contains("-->") {
            continue;
        }
        // A bare number is a cue counter only when a timestamp follows; in plain text it is a word like "2026".
        if t.chars().all(|c| c.is_ascii_digit()) && next_nonempty_is_timestamp(&trimmed[i + 1..]) {
            continue;
        }
        if lines.last().map(|l: &&str| *l == t).unwrap_or(false) {
            continue;
        }
        lines.push(t);
    }
    lines.join(" ")
}

fn next_nonempty_is_timestamp(rest: &[&str]) -> bool {
    rest.iter().find(|l| !l.is_empty()).is_some_and(|l| l.contains("-->"))
}

/// Reads at most `cap` bytes. A character cut by the cap is dropped; other invalid bytes (e.g. Windows-1252) become U+FFFD.
fn read_prefix(path: &Path, cap: u64) -> String {
    use std::io::Read;
    let Ok(f) = std::fs::File::open(path) else {
        return String::new();
    };
    let mut buf = Vec::new();
    if f.take(cap).read_to_end(&mut buf).is_err() {
        return String::new();
    }
    match String::from_utf8(buf) {
        Ok(s) => s,
        Err(e) => {
            let utf8_err = e.utf8_error();
            if utf8_err.error_len().is_none() {
                // Incomplete sequence at the end of the buffer: the cap cut a character.
                let ok = utf8_err.valid_up_to();
                String::from_utf8_lossy(&e.into_bytes()[..ok]).into_owned()
            } else {
                String::from_utf8_lossy(&e.into_bytes()).into_owned()
            }
        }
    }
}

pub fn list(dir: &Path, query: &str) -> Result<Vec<TranscriptMeta>> {
    let Ok(entries) = std::fs::read_dir(dir) else {
        return Ok(vec![]);
    };
    let q = crate::text_fold::fold(query.trim());
    let mut out = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if !path.is_file() || !is_transcript(&path) {
            continue;
        }
        let Ok(meta) = entry.metadata() else { continue };
        let cap = if q.is_empty() { PREVIEW_BYTES } else { MAX_BYTES };
        // An oversized file is searchable by name only; its placeholder is display text, never match text.
        let oversized = meta.len() > MAX_BYTES && !q.is_empty();
        let content = if oversized { String::new() } else { clean_subtitles(&read_prefix(&path, cap)) };
        let name = entry.file_name().to_string_lossy().to_string();
        if !q.is_empty() && !crate::text_fold::contains(&name, &q) && !crate::text_fold::contains(&content, &q) {
            continue;
        }
        let shown = if oversized { "(arquivo grande demais para pre-visualizar)" } else { content.as_str() };
        out.push(TranscriptMeta {
            name,
            modified_at: mtime_ms(&meta),
            size: meta.len(),
            preview: shown.chars().take(PREVIEW_CHARS).collect(),
        });
    }
    out.sort_by_key(|b| std::cmp::Reverse(b.modified_at));
    out.truncate(MAX_FILES);
    Ok(out)
}

pub fn read(dir: &Path, name: &str) -> Result<String> {
    let path = resolve_within(dir, name)?;
    // The folder is user-chosen, so the extension gate is what keeps `read` from exposing arbitrary files there.
    if !is_transcript(Path::new(name)) || !is_transcript(&path) {
        return Err(AppError::Config(
            crate::lang::tr("arquivo não é uma transcrição", "file is not a transcript").into(),
        ));
    }
    // A FIFO named `x.txt` would otherwise hang the read forever, and the size check can't race a growing file.
    let bytes = crate::store::read_capped(&path, MAX_BYTES, "transcrição maior que 5 MB")?;
    let text = String::from_utf8(bytes).map_err(|_| {
        AppError::Format(crate::lang::tr("transcrição não está em UTF-8", "transcript is not UTF-8").into())
    })?;
    Ok(clean_subtitles(&text))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cleans_vtt_leaving_only_the_speech() {
        let vtt = "WEBVTT\n\n1\n00:00:01.000 --> 00:00:04.000\nBom dia pessoal\n\n2\n00:00:04.000 --> 00:00:06.000\nvamos comecar";
        assert_eq!(clean_subtitles(vtt), "Bom dia pessoal vamos comecar");
    }

    #[test]
    fn removes_consecutive_repetition_in_subtitles() {
        let srt = "1\n00:00:01,000 --> 00:00:02,000\nteste\n\n2\n00:00:02,000 --> 00:00:03,000\nteste";
        assert_eq!(clean_subtitles(srt), "teste");
    }

    #[test]
    fn keeps_a_number_line_that_is_not_a_cue_counter() {
        assert_eq!(clean_subtitles("Ano\n2026\nfim"), "Ano 2026 fim");
    }

    #[test]
    fn rejects_a_name_that_escapes_the_folder() {
        let dir = std::env::temp_dir();
        for malicious in ["../segredo.txt", "sub/dir.txt", "..", "a\\b.txt"] {
            assert!(resolve_within(&dir, malicious).is_err(), "aceitou {malicious}");
        }
    }

    #[test]
    fn listing_without_a_query_does_not_read_the_whole_file() {
        let dir = std::env::temp_dir().join(format!("canto-transc-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let big = dir.join("longa.txt");
        // Needle after the preview cap: only search should reach it.
        let mut content = "a".repeat(PREVIEW_BYTES as usize + 10);
        content.push_str(" agulha-no-fim");
        std::fs::write(&big, &content).unwrap();

        let without_query = list(&dir, "").unwrap();
        assert_eq!(without_query.len(), 1);
        assert!(!without_query[0].preview.contains("agulha-no-fim"));

        assert_eq!(list(&dir, "agulha-no-fim").unwrap().len(), 1);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn prefix_does_not_break_a_multibyte_character() {
        let dir = std::env::temp_dir().join(format!("canto-utf8-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = dir.join("acento.txt");
        std::fs::write(&file, "ção").unwrap();
        // 3 bytes: whole "ç" (2 bytes), the half-cut "ã" is dropped.
        assert_eq!(read_prefix(&file, 3), "ç");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn oversized_file_is_matched_by_name_only_not_by_placeholder_text() {
        let dir = std::env::temp_dir().join(format!("canto-grande-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        // Sparse file over the cap: search must not read it, and its placeholder must not be searchable.
        std::fs::File::create(dir.join("grande.txt")).unwrap().set_len(MAX_BYTES + 1).unwrap();

        assert!(list(&dir, "para").unwrap().is_empty(), "placeholder text matched a query");
        assert!(list(&dir, "arquivo").unwrap().is_empty(), "placeholder text matched a query");
        assert_eq!(list(&dir, "grande").unwrap().len(), 1);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn search_finds_text_after_a_non_utf8_byte() {
        let dir = std::env::temp_dir().join(format!("canto-latin1-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        // Windows-1252 "ã" is the single byte 0xE3, invalid as UTF-8.
        std::fs::write(dir.join("ata.txt"), b"Reuni\xe3o agulha").unwrap();
        let found = list(&dir, "agulha").unwrap();
        assert_eq!(found.len(), 1);
        assert!(found[0].preview.contains("agulha"), "preview cut: {}", found[0].preview);
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn read_rejects_a_file_that_is_not_a_transcript() {
        let dir = std::env::temp_dir().join(format!("canto-transc-ext-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(dir.join("segredo.env"), "TOKEN=x").unwrap();
        std::fs::write(dir.join("ata.txt"), "Bom dia").unwrap();
        assert!(read(&dir, "segredo.env").is_err(), "read a non-transcript file");
        assert_eq!(read(&dir, "ata.txt").unwrap(), "Bom dia");
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[cfg(unix)]
    #[test]
    fn read_refuses_a_fifo_posing_as_a_transcript_without_blocking() {
        use crate::store::tests::{make_fifo, within_5s};
        let dir = std::env::temp_dir().join(format!("canto-transc-fifo-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&dir);
        std::fs::create_dir_all(&dir).unwrap();
        make_fifo(&dir.join("ata.txt"));
        let d = dir.clone();
        assert!(within_5s(move || read(&d, "ata.txt")).is_err());
        let _ = std::fs::remove_dir_all(&dir);
    }

    #[test]
    fn only_accepts_transcript_extensions() {
        assert!(is_transcript(Path::new("reuniao.vtt")));
        assert!(is_transcript(Path::new("REUNIAO.TXT")));
        assert!(!is_transcript(Path::new("segredo.env")));
        assert!(!is_transcript(Path::new("chave.pem")));
    }
}
