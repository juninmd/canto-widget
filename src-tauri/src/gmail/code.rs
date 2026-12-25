//! Finds the sign-in code in a message's subject and snippet. Showing a wrong number is worse than showing none, so a
//! number counts only next to a word that names a code.

/// Words that name a one-time code, in the languages these mails arrive in.
const NAMES: [&str; 9] =
    ["código", "codigo", "code", "passcode", "otp", "pin", "one-time", "verificationcode", "sicherheitscode"];
/// "Tracking code", "código promocional": the word names something else.
const OTHER_BEFORE: [&str; 17] = [
    "zip",
    "area",
    "country",
    "promo",
    "promotional",
    "discount",
    "coupon",
    "referral",
    "tracking",
    "source",
    "error",
    "qr",
    "order",
    "product",
    "postal",
    "open",
    "bar",
];
const OTHER_AFTER: [&str; 21] = [
    "postal",
    "promocional",
    "promo",
    "rastreio",
    "rastreamento",
    "desconto",
    "barras",
    "cupom",
    "review",
    "reviews",
    "indicação",
    "produto",
    "pedido",
    "cliente",
    "fonte",
    "aberto",
    "source",
    "owners",
    "snippet",
    "scanning",
    "erro",
];
/// What comes right before a number that is something else: money, an order, the end of a card.
const NOT_A_CODE_AFTER: [&str; 14] = [
    "r$",
    "us$",
    "$",
    "€",
    "nº",
    "n°",
    "pedido",
    "order",
    "protocolo",
    "ticket",
    "final",
    "ending",
    "fatura",
    "invoice",
];
/// Words between the name and its number: "seu código de verificação do Exemplo é 123456".
const REACH: usize = 12;

fn bare(word: &str) -> &str {
    word.trim_matches(|c: char| !c.is_alphanumeric() && !matches!(c, '$' | '€' | '#' | '%' | '/' | 'º' | '°'))
}

/// The digits of "482913", "482-913" or "G-482913"; the letter is already printed beside the field it goes in.
fn digits(word: &str) -> Option<String> {
    let body = word.split_once('-').filter(|(head, _)| head.len() == 1 && head.starts_with(char::is_alphabetic));
    let body = body.map_or(word, |(_, rest)| rest);
    let joined: String = body.chars().filter(|c| *c != '-').collect();
    let halves: Vec<&str> = body.split('-').collect();
    let even = halves.len() == 1 || (halves.len() == 2 && halves[0].len() == halves[1].len() && halves[0].len() >= 3);
    let year = joined.len() == 4 && (joined.starts_with("19") || joined.starts_with("20"));
    ((4..=8).contains(&joined.len()) && joined.bytes().all(|b| b.is_ascii_digit()) && even && !year).then_some(joined)
}

/// "7KQ2MX": capitals and digits together, as some services send.
fn mixed(word: &str) -> Option<String> {
    let ok = (5..=8).contains(&word.len())
        && word.bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit())
        && word.bytes().any(|b| b.is_ascii_digit())
        && word.bytes().filter(u8::is_ascii_uppercase).count() >= 2;
    ok.then(|| word.to_string())
}

fn half(word: &str) -> bool {
    matches!(word.len(), 3 | 4) && word.bytes().all(|b| b.is_ascii_digit())
}

fn names_a_code(words: &[String], i: usize) -> bool {
    let near =
        |at: Option<usize>, list: &[&str]| at.and_then(|at| words.get(at)).is_some_and(|w| list.contains(&w.as_str()));
    NAMES.contains(&words[i].as_str())
        && !near(i.checked_sub(1), &OTHER_BEFORE)
        && !near(Some(i + 1), &OTHER_AFTER)
        // "código de rastreio", "código do pedido"
        && !(near(Some(i + 1), &["de", "do", "da", "of", "for"]) && near(Some(i + 2), &OTHER_AFTER))
}

pub fn find(subject: &str, snippet: &str) -> Option<String> {
    let text = format!("{subject} · {snippet}");
    let raw: Vec<&str> = text.split_whitespace().map(bare).filter(|w| !w.is_empty()).collect();
    let words: Vec<String> = raw.iter().map(|w| w.to_lowercase()).collect();
    let names: Vec<usize> = (0..words.len()).filter(|&i| names_a_code(&words, i)).collect();
    let mut best: Option<(usize, String)> = None;
    let mut i = 0;
    while i < raw.len() {
        // "482 913" is one code printed in two halves.
        let pair = raw.get(i + 1).is_some_and(|next| half(raw[i]) && half(next) && next.len() == raw[i].len());
        let value = if pair { digits(&format!("{}-{}", raw[i], raw[i + 1])) } else { None };
        let step = if value.is_some() { 2 } else { 1 };
        let value = value.or_else(|| digits(raw[i])).or_else(|| mixed(raw[i]));
        let other = i > 0 && NOT_A_CODE_AFTER.contains(&words[i - 1].as_str())
            || i > 1 && words[i - 2] == "ending" && words[i - 1] == "in";
        let away = names.iter().map(|&n| n.abs_diff(i)).min().filter(|&d| d <= REACH);
        if let (Some(value), Some(away), false) = (value, away, other) {
            if best.as_ref().is_none_or(|(d, _)| away < *d) {
                best = Some((away, value));
            }
        }
        i += step;
    }
    best.map(|(_, value)| value)
}

#[cfg(test)]
mod tests {
    use super::find;

    #[test]
    fn finds_the_code_the_ways_services_write_it() {
        for (subject, snippet, code) in [
            ("Seu código de verificação", "Use 482913 para entrar. Ele expira em 10 minutos.", "482913"),
            ("482913 é o seu código do Exemplo", "", "482913"),
            ("Your verification code", "Enter 482 913 to sign in", "482913"),
            ("Sign in to Example", "Your one-time passcode is 482-913.", "482913"),
            ("Código de acceso", "Tu código es: 5021", "5021"),
            ("Example", "G-482913 is your verification code.", "482913"),
            ("Confirm your email", "Your code: 7KQ2MX", "7KQ2MX"),
            ("Pedido 99887766 e acesso", "Seu código é 482913", "482913"),
        ] {
            assert_eq!(find(subject, snippet).as_deref(), Some(code), "{subject} / {snippet}");
        }
    }

    #[test]
    fn a_number_that_is_not_a_code_stays_out() {
        for (subject, snippet) in [
            ("Fatura de outubro", "Total de R$ 1234 com vencimento em 10/10/2026"),
            ("Seu pedido saiu", "Código de rastreio 88213377"),
            ("Oferta", "Use o código promocional VERAO25 e ganhe desconto"),
            ("Code review requested", "Pull request 48213 needs your review"),
            ("Seu código", "Cartão final 1234, compra em 2026"),
            ("Your zip code", "Deliver to 94107"),
            ("Security code notice", "Your card ending in 4821 was used"),
            ("Reunião às 1500", "Sala 4021"),
            ("Seu código chegou", "Abra o app para ver"),
            ("", ""),
        ] {
            assert_eq!(find(subject, snippet), None, "{subject} / {snippet}");
        }
    }

    #[test]
    fn odd_text_never_panics() {
        for text in ["código 🔐 ４８２９１３", "code -", "code --- 12-", "pin é-1234", "code \u{200b}482913"]
        {
            let _ = find(text, text);
        }
    }
}
