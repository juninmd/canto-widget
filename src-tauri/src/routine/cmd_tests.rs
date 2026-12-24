use super::*;
use crate::model::Repeat;
use crate::routine::actions::{path, Method};
use crate::routine::draft::{ActionDraft, Step};

const THU: &str = "2026-12-24";

fn state(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-rotinas-cmd-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let st = AppState::new(dir);
    st.create("senha-de-teste-forte").unwrap();
    st
}

fn step(title: &str, action: Option<ActionDraft>) -> Step {
    Step { id: None, title: title.into(), action }
}

fn draft(steps: Vec<Step>) -> Draft {
    Draft {
        title: "Começar o dia".into(),
        time: Some("08:30".into()),
        repeat: Some(Repeat::Daily),
        steps,
        ..Default::default()
    }
}

fn webhook() -> ActionDraft {
    ActionDraft::Webhook {
        method: Method::Post,
        url: Some("https://hooks.example/segredo-na-url".into()),
        body: String::new(),
        header: "X-Token".into(),
        secret: Some("s3gredo".into()),
    }
}

fn cards(st: &AppState) -> Vec<RoutineCard> {
    let book = st.routine_book().unwrap();
    st.read(|d| view::list(d, THU).into_iter().map(|r| card(r, &book)).collect()).unwrap()
}

#[test]
fn a_saved_routine_shows_its_actions_and_nothing_secret_leaves_the_sealed_file() {
    let (st, runs) = (state("salvar"), Runs::default());
    let page = ActionDraft::Page { url: "github.com".into() };
    let steps = vec![step("PRs", Some(page)), step("Deploy", Some(webhook())), step("Água", None)];
    save(&st, &runs, None, draft(steps), true, THU).unwrap();
    let all = cards(&st);
    assert_eq!((all.len(), all[0].actions.len(), all[0].auto), (1, 2, true));
    let sent = serde_json::to_string(&all).unwrap();
    let on_disk = std::fs::read_to_string(path(&st.dir)).unwrap();
    let vault = st.read(|d| serde_json::to_string(d).unwrap()).unwrap();
    for secret in ["s3gredo", "segredo-na-url"] {
        assert!(!sent.contains(secret) && !on_disk.contains(secret) && !vault.contains(secret), "{secret} leaked");
    }
}

#[test]
fn a_refused_action_leaves_the_vault_as_it_was() {
    let (st, runs) = (state("recusa"), Runs::default());
    let bad = ActionDraft::Page { url: "file:///etc/passwd".into() };
    assert!(save(&st, &runs, None, draft(vec![step("x", Some(bad))]), true, THU).is_err());
    assert!(cards(&st).is_empty());
}

#[test]
fn an_edit_drops_the_action_of_a_removed_step_and_ending_drops_them_all() {
    let (st, runs) = (state("editar"), Runs::default());
    let steps =
        vec![step("PRs", Some(ActionDraft::Page { url: "github.com".into() })), step("Deploy", Some(webhook()))];
    save(&st, &runs, None, draft(steps), true, THU).unwrap();
    let (series, kept) = (cards(&st)[0].routine.series.clone(), cards(&st)[0].routine.steps[1].clone());
    let keep = ActionDraft::Webhook {
        method: Method::Post,
        url: None,
        body: String::new(),
        header: "X-Token".into(),
        secret: None,
    };
    let edited = draft(vec![Step { id: Some(kept.id.clone()), title: "Deploy".into(), action: Some(keep) }]);
    save(&st, &runs, Some(series.clone()), edited, false, THU).unwrap();
    let book = st.routine_book().unwrap();
    assert_eq!(book.actions.keys().collect::<Vec<_>>(), [&kept.id]);
    assert!(!book.routines[&series].auto);
    end(&st, &runs, &series, THU).unwrap();
    assert_eq!(st.routine_book().unwrap(), Book::default());
}

#[test]
fn without_a_time_or_an_action_there_is_nothing_to_run_alone() {
    let (st, runs) = (state("auto"), Runs::default());
    save(&st, &runs, None, draft(vec![step("Água", None)]), true, THU).unwrap();
    let page = Some(ActionDraft::Page { url: "github.com".into() });
    save(&st, &runs, None, Draft { time: None, ..draft(vec![step("PRs", page)]) }, true, THU).unwrap();
    assert!(cards(&st).iter().all(|c| !c.auto));
}

#[test]
fn actions_stay_readable_after_a_password_change() {
    let (st, runs) = (state("senha"), Runs::default());
    save(&st, &runs, None, draft(vec![step("Deploy", Some(webhook()))]), true, THU).unwrap();
    let before = st.routine_book().unwrap();
    st.change_password("senha-de-teste-forte", "outra-senha-forte").unwrap();
    st.lock();
    st.unlock("outra-senha-forte").unwrap();
    assert_eq!(st.routine_book().unwrap(), before);
}
