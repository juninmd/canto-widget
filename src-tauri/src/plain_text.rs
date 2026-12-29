//! Google Calendar descriptions arrive as HTML: plain text for most views, bounded markup for the alert that filters it.

const BREAKS: [&str; 6] = ["<br>", "<br/>", "<br />", "</p>", "</li>", "</div>"];
const ENTITIES: [(&str, &str); 6] =
    [("&nbsp;", " "), ("&lt;", "<"), ("&gt;", ">"), ("&quot;", "\""), ("&#39;", "'"), ("&amp;", "&")];

/// Tags become nothing, block ends become line breaks, and the result is cut at `max` characters.
pub fn plain_text(html: &str, max: usize) -> String {
    let mut s = html.to_string();
    for b in BREAKS {
        s = replace_ci(&s, b, "\n");
    }
    let mut out = String::with_capacity(s.len());
    let mut in_tag = false;
    for c in s.chars() {
        match c {
            '<' => in_tag = true,
            '>' if in_tag => in_tag = false,
            _ if !in_tag => out.push(c),
            _ => {}
        }
    }
    for (from, to) in ENTITIES {
        out = out.replace(from, to);
    }
    let lines: Vec<&str> = out.lines().map(str::trim).collect();
    let mut text = lines.join("\n");
    while text.contains("\n\n\n") {
        text = text.replace("\n\n\n", "\n\n");
    }
    let text = text.trim();
    match text.char_indices().nth(max) {
        Some((i, _)) => format!("{}…", text[..i].trim_end()),
        None => text.to_string(),
    }
}

/// The markup itself, cut at `max` characters and never inside a tag; empty when there is no tag worth keeping.
pub fn rich_text(html: &str, max: usize) -> String {
    let tagged =
        html.char_indices().any(|(i, c)| c == '<' && html[i + 1..].starts_with(|n: char| n.is_ascii_alphabetic()));
    if !tagged {
        return String::new();
    }
    let Some((end, _)) = html.char_indices().nth(max) else { return html.to_string() };
    let cut = &html[..end];
    let whole = match (cut.rfind('<'), cut.rfind('>')) {
        (Some(open), close) if close.is_none_or(|c| c < open) => &cut[..open],
        _ => cut,
    };
    format!("{}…", whole.trim_end())
}

/// A text any program can set, made fit for one line: no control characters, no line breaks, cut at `max` characters.
pub fn one_line(s: &str, max: usize) -> String {
    let words = s.split(|c: char| c.is_whitespace() || c.is_control()).filter(|w| !w.is_empty());
    words.collect::<Vec<_>>().join(" ").chars().take(max).collect()
}

fn replace_ci(s: &str, pat: &str, to: &str) -> String {
    let lower = s.to_ascii_lowercase();
    let mut out = String::with_capacity(s.len());
    let mut last = 0;
    for (i, _) in lower.match_indices(pat) {
        out.push_str(&s[last..i]);
        out.push_str(to);
        last = i + pat.len();
    }
    out.push_str(&s[last..]);
    out
}

#[cfg(test)]
mod tests {
    use super::{plain_text, rich_text};

    #[test]
    fn markup_from_calendar_becomes_readable_lines() {
        let html =
            "Pauta:<br><ul><li>Roadmap</li><li>Riscos &amp; prazos</li></ul><p>Link: <a href=\"https://x\">doc</a></p>";
        assert_eq!(plain_text(html, 500), "Pauta:\nRoadmap\nRiscos & prazos\nLink: doc");
    }

    #[test]
    fn a_script_tag_cannot_survive_as_markup() {
        let out = plain_text("<script>alert(1)</script>oi <b>x</b>", 500);
        assert!(!out.contains('<'), "{out}");
    }

    #[test]
    fn escaped_brackets_are_shown_as_text_not_parsed() {
        assert_eq!(plain_text("a &lt;b&gt; c", 500), "a <b> c");
    }

    #[test]
    fn long_text_is_cut_on_a_character_boundary() {
        let out = plain_text(&"ç".repeat(50), 10);
        assert_eq!(out, format!("{}…", "ç".repeat(10)));
    }

    #[test]
    fn markup_is_only_kept_when_there_is_some() {
        assert_eq!(rich_text("Pauta\n1 < 2 e 3 > 2", 500), "");
        assert_eq!(rich_text("<b>Pauta</b>", 500), "<b>Pauta</b>");
    }

    #[test]
    fn long_markup_is_never_cut_inside_a_tag() {
        assert_eq!(rich_text("<b>çç</b> <a href=\"https://x.com\">doc</a>", 15), "<b>çç</b>…");
        assert_eq!(rich_text("<p>abcdef</p>", 6), "<p>abc…");
    }

    #[test]
    fn blank_runs_collapse_to_one_empty_line() {
        assert_eq!(plain_text("a<br><br><br><br>b", 500), "a\n\nb");
    }
}
