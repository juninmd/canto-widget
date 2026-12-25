use super::*;

fn code(value: &str, at: i64) -> Code {
    Code { value: value.into(), from: "Exemplo".into(), at }
}

#[test]
fn a_code_shows_for_a_few_minutes_and_leaves_once_copied() {
    let c = GmailCodes::default();
    c.arrived(code("482913", 1000));
    assert_eq!(c.current(1000 + LIFE_MS - 1).unwrap().value, "482913");
    assert!(c.current(1000 + LIFE_MS).is_none(), "an old code only gets in the way");
    assert_eq!(c.take(2000).unwrap().value, "482913");
    assert!(c.current(2000).is_none() && c.take(2000).is_none());
}

#[test]
fn a_code_never_enters_the_clipboard_history_however_it_is_copied() {
    let c = GmailCodes::default();
    c.arrived(code("482913", 1000));
    c.take(1000);
    assert!(c.is_code("482913") && c.is_code(" 482 913\n") && c.is_code("482-913"));
    assert!(!c.is_code("482914") && !c.is_code("") && !c.is_code(" - "));
    assert!(!c.is_code(&"482913 ".repeat(9)), "a text that mentions it is kept");
}

#[test]
fn the_newest_message_with_a_code_wins() {
    let mail = |subject: &str, date| Mail { subject: subject.into(), date, ..Default::default() };
    let mails = [mail("Seu código é 111222", 10), mail("Seu código é 333444", 20), mail("Novidades", 30)];
    assert_eq!(newest(&mails).unwrap().value, "333444");
    assert!(newest(&mails[2..]).is_none());
}
