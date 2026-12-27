use super::*;
use crate::model::now_ms;
use crate::vault::AppState;

pub(super) fn home(name: &str) -> PathBuf {
    let dir = std::env::temp_dir().join(format!("canto-agents-{name}-{}-{}", std::process::id(), now_ms()));
    std::fs::create_dir_all(dir.join(".claude")).unwrap();
    std::fs::create_dir_all(dir.join("trabalho")).unwrap();
    dir
}

fn open(dir: &Path) -> AppState {
    let st = AppState::new(dir.join("dados"));
    st.create("senha-mestra").unwrap();
    st
}

fn draft(name: &str, folder: &str) -> Draft {
    Draft { name: name.into(), folder: folder.into(), ..Default::default() }
}

fn litellm(url: &str, key: &str) -> Draft {
    Draft { url: url.into(), key: key.into(), ..Default::default() }
}

#[test]
fn two_accounts_of_the_same_tool_live_side_by_side_but_never_in_the_same_folder() {
    let home = home("two");
    let st = open(&home);
    let accounts = Accounts::default();
    accounts.add(&st, Account::new(Tool::Claude, &draft("pessoal", ""), &home).unwrap()).unwrap();
    accounts.add(&st, Account::new(Tool::Claude, &draft("trabalho", "~/trabalho"), &home).unwrap()).unwrap();
    assert_eq!(accounts.list().len(), 2);
    let again = Account::new(Tool::Claude, &draft("x", &home.join("trabalho/.").to_string_lossy()), &home).unwrap();
    assert!(accounts.room_for(&again).is_err(), "the same folder written another way is the same account");
    let other = Account::new(Tool::Codex, &draft("x", "~/trabalho"), &home).unwrap();
    assert!(accounts.room_for(&other).is_ok());
}

#[test]
fn a_folder_has_to_be_there_unless_the_tool_makes_it_later() {
    let home = home("folder");
    assert!(Account::new(Tool::Claude, &draft("", ""), &home).is_ok());
    assert!(Account::new(Tool::Codex, &draft("", ""), &home).is_err(), "no ~/.codex on this machine");
    assert!(Account::new(Tool::Opencode, &draft("", ""), &home).is_ok());
    assert!(Account::new(Tool::Opencode, &draft("", "~/nada"), &home).is_err());
    assert!(Account::new(Tool::Claude, &draft("", "trabalho"), &home).is_err(), "relative to what?");
    let agy = Account::new(Tool::Antigravity, &draft("", "~/trabalho"), &home).unwrap();
    assert_eq!(agy.folder, home.join(".gemini/config"), "it has one place only");
}

#[test]
fn the_key_is_required_sealed_and_never_shown() {
    let home = home("key");
    let st = open(&home);
    assert!(Account::new(Tool::Litellm, &litellm("https://ia.exemplo.com/v1", " "), &home).is_err());
    assert!(Account::new(Tool::Litellm, &litellm("http://ia.exemplo.com", "chave-ficticia"), &home).is_err());
    let account =
        Account::new(Tool::Litellm, &litellm("https://ia.exemplo.com/v1/", " chave-ficticia "), &home).unwrap();
    assert_eq!((account.url.as_str(), account.key.as_str()), ("https://ia.exemplo.com", "chave-ficticia"));
    let accounts = Accounts::default();
    accounts.add(&st, account).unwrap();
    let file = std::fs::read_to_string(path(&st.dir)).unwrap();
    assert!(!file.contains("chave-ficticia") && !file.contains("exemplo"));

    let again = Accounts::default();
    assert!(again.ensure_loaded(&st).unwrap());
    assert!(!again.ensure_loaded(&st).unwrap());
    let shown = serde_json::to_string(&live::Live::default().view(&again.list(), 0)).unwrap();
    assert!(shown.contains("ia.exemplo.com") && !shown.contains("chave-ficticia"), "{shown}");
}

#[test]
fn a_refused_save_leaves_the_list_as_it_was() {
    let home = home("refused");
    let st = open(&home);
    let accounts = Accounts::default();
    accounts.add(&st, Account::new(Tool::Claude, &draft("a", ""), &home).unwrap()).unwrap();
    let id = accounts.list()[0].id.clone();
    accounts.show(&st, &id, false).unwrap();
    st.lock();
    assert!(accounts.remove(&st, &id).is_err());
    assert!(!accounts.get(&id).unwrap().on);
}

#[test]
fn a_new_master_password_keeps_the_accounts() {
    let home = home("password");
    let st = open(&home);
    Accounts::default().add(&st, Account::new(Tool::Claude, &draft("pessoal", ""), &home).unwrap()).unwrap();
    st.change_password("senha-mestra", "outra-senha-mestra").unwrap();
    let again = Accounts::default();
    again.ensure_loaded(&st).unwrap();
    assert_eq!(again.list()[0].name, "pessoal");
}
