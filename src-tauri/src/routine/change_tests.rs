use super::*;
use crate::model::Repeat;
use crate::routine::actions::{path, Book, Method, Settings};
use crate::routine::cmd::{card, RoutineCard};
use crate::routine::draft::{ActionDraft, Step};
use crate::routine::{materialize, view};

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

#[test]
fn a_step_id_from_another_routine_brings_nothing_from_it() {
    let (st, runs) = (state("ids"), Runs::default());
    save(&st, &runs, None, draft(vec![step("Deploy", Some(webhook()))]), true, THU).unwrap();
    let stolen = cards(&st)[0].routine.steps[0].id.clone();
    let keep = |url: &str| ActionDraft::Webhook {
        method: Method::Get,
        url: Some(url.into()),
        body: String::new(),
        header: "X-Token".into(),
        secret: None,
    };
    let theft = Step { id: Some(stolen.clone()), title: "x".into(), action: Some(keep("https://hooks.example/")) };
    assert!(save(&st, &runs, None, draft(vec![theft]), true, THU).is_err(), "inherited the other secret");
    let twice = || Step { id: Some(stolen.clone()), title: "x".into(), action: None };
    let series = cards(&st)[0].routine.series.clone();
    save(&st, &runs, Some(series), draft(vec![twice(), twice()]), true, THU).unwrap();
    let steps = &cards(&st)[0].routine.steps;
    assert_ne!(steps[0].id, steps[1].id);
}

#[test]
fn secrets_of_a_routine_deleted_elsewhere_go_away_on_the_next_save() {
    let (st, runs) = (state("orfao"), Runs::default());
    save(&st, &runs, None, draft(vec![step("Deploy", Some(webhook()))]), true, THU).unwrap();
    st.mutate(|d| d.tasks.clear()).unwrap();
    save(&st, &runs, None, draft(vec![step("Água", None)]), false, THU).unwrap();
    let book = st.routine_book().unwrap();
    assert_eq!((book.actions.len(), book.routines.len()), (0, 1));
}

#[test]
fn a_new_routine_that_could_not_be_written_can_be_saved_again_without_a_copy() {
    let (st, runs) = (state("disco"), Runs::default());
    let blocked = path(&st.dir);
    std::fs::create_dir_all(blocked.join("x")).unwrap();
    let new = || draft(vec![step("PRs", Some(ActionDraft::Page { url: "github.com".into() }))]);
    assert!(save(&st, &runs, None, new(), true, THU).is_err());
    std::fs::remove_dir_all(&blocked).unwrap();
    assert!(st.read(|d| d.tasks.is_empty()).unwrap());
    save(&st, &runs, None, new(), true, THU).unwrap();
    assert_eq!(cards(&st).len(), 1);
}

#[test]
fn deleting_todays_task_in_tarefas_skips_the_day_and_keeps_the_routine() {
    let (st, runs) = (state("pular"), Runs::default());
    save(&st, &runs, None, draft(vec![step("Deploy", Some(webhook()))]), true, THU).unwrap();
    let id = st.read(|d| d.tasks[0].id.clone()).unwrap();
    assert!(remove(&st, &id).unwrap().is_some());
    st.mutate(|d| materialize(d, THU, 1)).unwrap();
    let all = cards(&st);
    assert_eq!((all.len(), all[0].actions.len(), all[0].routine.today.is_none()), (1, 1, true));
    // An ordinary repeating task made in Tarefas behaves as always: deleting its only day ends it.
    let mut t = Task { id: "t1".into(), title: "Daily".into(), day: THU.into(), ..Default::default() };
    crate::routine::set_schedule(&mut t, None, Some(Repeat::Daily), 1).unwrap();
    st.mutate(|d| d.tasks.push(t)).unwrap();
    remove(&st, "t1").unwrap();
    assert_eq!(cards(&st).len(), 1);
    assert!(!Book::default().knows(&VaultData::default(), "t1") && !Settings::default().auto);
}
