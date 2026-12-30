//! The description of an issue or PR as the lists show it.
const SNIPPET_CHARS: usize = 200;

/// The description squeezed to one line and cut at `SNIPPET_CHARS` (with an ellipsis), so lists stay small.
pub(crate) fn snippet(text: Option<&str>) -> String {
    let flat = text.unwrap_or_default().split_whitespace().collect::<Vec<_>>().join(" ");
    if flat.chars().count() <= SNIPPET_CHARS {
        return flat;
    }
    let cut: String = flat.chars().take(SNIPPET_CHARS).collect();
    format!("{}…", cut.trim_end())
}
