//! Pictures pasted on GitHub live under `user-attachments`, which only answers a browser session when the repository is
//! private. The HTML GitHub renders carries the same picture under a signed address, good for a few minutes.
const PASTED: &str = "https://github.com/user-attachments/assets/";
const SIGNED: &str = "https://private-user-images.githubusercontent.com/";
/// The media type that answers a body as Markdown and as HTML.
pub const FULL: &str = "application/vnd.github.full+json";

/// `body` with each pasted picture under the signed address that `html` has for it; the rest stays as written.
pub fn sign(body: &str, html: &str) -> String {
    let mut out = String::with_capacity(body.len());
    let mut rest = body;
    while let Some(at) = rest.find(PASTED) {
        let (before, link) = rest.split_at(at);
        out.push_str(before);
        let id_len = link[PASTED.len()..].bytes().take_while(|b| b.is_ascii_hexdigit() || *b == b'-').count();
        let (link, after) = link.split_at(PASTED.len() + id_len);
        out.push_str(&signed_for(&link[PASTED.len()..], html).unwrap_or_else(|| link.to_string()));
        rest = after;
    }
    out.push_str(rest);
    out
}

fn signed_for(id: &str, html: &str) -> Option<String> {
    // A whole uuid, so one picture never answers for another.
    if id.len() != 36 {
        return None;
    }
    html.match_indices(SIGNED)
        .filter_map(|(at, _)| html[at..].split(['"', '\'', '<', ' ']).next())
        .find(|url| url.split('?').next().is_some_and(|path| path.contains(id)))
        .map(|url| url.replace("&amp;", "&"))
}

#[cfg(test)]
mod tests {
    use super::*;

    const ID: &str = "0b9fcb4a-1111-4222-8333-444455556666";

    #[test]
    fn a_pasted_picture_takes_the_signed_address_of_the_html() {
        let html = format!(r#"<img src="{SIGNED}7/99-{ID}.png?jwt=aa.bb&amp;x=1" alt="a">"#);
        let body = format!("Antes ![a]({PASTED}{ID}) e <img src=\"{PASTED}{ID}\">");
        let url = format!("{SIGNED}7/99-{ID}.png?jwt=aa.bb&x=1");
        assert_eq!(sign(&body, &html), format!("Antes ![a]({url}) e <img src=\"{url}\">"));
        assert!(crate::forge::image::allowed("github", "", &url));
    }

    #[test]
    fn what_the_html_does_not_sign_stays_as_written() {
        let body = format!("ção ![a]({PASTED}{ID}) {PASTED} fim");
        assert_eq!(sign(&body, ""), body);
        assert_eq!(sign(&body, &format!("{SIGNED}7/99-outra.png?jwt=a")), body);
        assert_eq!(sign("", ""), "");
    }
}
