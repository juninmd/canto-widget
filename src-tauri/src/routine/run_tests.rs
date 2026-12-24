use std::cell::RefCell;

use super::*;
use crate::model::Repeat;
use crate::routine::actions::Settings;
use crate::routine::draft::{Draft, Step};
use crate::routine::watch::automatic;
use crate::routine::{materialize, reminders_for};

const THU: &str = "2026-12-24";
const FRI: &str = "2026-12-25";

fn state(name: &str) -> AppState {
    let dir = std::env::temp_dir().join(format!("canto-rotinas-{name}-{}", std::process::id()));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).unwrap();
    let st = AppState::new(dir);
    st.create("senha-de-teste-forte").unwrap();
    st
}

/// Steps "a" (page), "b" (page) and "c" (by hand), daily at 08:30.
fn routine(st: &AppState) -> String {
    let step = |id: &str| Step { id: Some(id.into()), title: id.to_uppercase(), action: None };
    let draft = Draft {
        title: "Começar o dia".into(),
        time: Some("08:30".into()),
        repeat: Some(Repeat::Daily),
        steps: vec![step("a"), step("b"), step("c")],
        ..Default::default()
    };
    let series = "r1".to_string();
    st.mutate(|d| super::super::edit::create(d, &series, &draft, THU, 1)).unwrap().unwrap();
    let mut book = Book::default();
    for id in ["a", "b"] {
        book.actions.insert(id.into(), Action::Page { url: format!("https://{id}.example/") });
    }
    book.routines.insert(series.clone(), Settings { auto: true, time: Some("08:30".into()), ..Default::default() });
    st.save_routine_book(&book).unwrap();
    series
}

fn open_steps(st: &AppState) -> Vec<String> {
    st.read(|d| {
        let t = d.tasks.iter().find(|t| t.day == THU).unwrap();
        t.subtasks.iter().filter(|s| !s.done).map(|s| s.id.clone()).collect()
    })
    .unwrap()
}

/// Runs with a fake `perform`: `fail` is the page that does not open. Returns the pages tried.
fn go(st: &AppState, runs: &Runs, series: &str, pick: Pick, fail: &str) -> (Vec<String>, LastRun) {
    let tried = RefCell::new(Vec::new());
    let last = run(st, runs, (series, THU), pick, |a| {
        let Action::Page { url } = a else { panic!("only pages here") };
        let host = url.chars().nth(8).unwrap().to_string();
        tried.borrow_mut().push(host.clone());
        if host == fail {
            Err("não abriu".into())
        } else {
            Ok("página aberta".into())
        }
    })
    .unwrap()
    .unwrap();
    (tried.into_inner(), last)
}

#[test]
fn what_worked_is_checked_what_failed_stays_and_only_that_runs_again() {
    let (st, runs) = (state("falha"), Runs::default());
    let series = routine(&st);
    let (tried, last) = go(&st, &runs, &series, Pick::Button, "a");
    assert_eq!(tried, ["a", "b"], "a failure must not stop the next step");
    assert_eq!(last.results.iter().map(|r| r.ok).collect::<Vec<_>>(), [false, true]);
    assert_eq!(open_steps(&st), ["a", "c"]);
    assert_eq!(go(&st, &runs, &series, Pick::Button, "").0, ["a"]);
    assert_eq!(open_steps(&st), ["c"], "a step by hand is never checked by a run");
    assert_eq!(go(&st, &runs, &series, Pick::Clock, "").0, Vec::<String>::new(), "the clock repeats nothing");
    assert_eq!(go(&st, &runs, &series, Pick::Button, "").0, ["a", "b"], "the button runs a finished routine again");
}

#[test]
fn one_step_alone_changes_only_its_own_result() {
    let (st, runs) = (state("um-passo"), Runs::default());
    let series = routine(&st);
    go(&st, &runs, &series, Pick::Button, "a");
    go(&st, &runs, &series, Pick::Step("a".into()), "");
    let saved = st.routine_book().unwrap().routines[&series].last_run.clone().unwrap();
    assert_eq!(saved.results.iter().filter(|r| r.ok).count(), 2);
}

#[test]
fn a_second_run_while_one_is_going_is_refused() {
    let (st, runs) = (state("duplo"), Runs::default());
    let series = routine(&st);
    let inner = RefCell::new(None);
    run(&st, &runs, (&series, THU), Pick::Step("a".into()), |_| {
        let again = run(&st, &runs, (&series, THU), Pick::Button, |_| panic!("ran twice"));
        *inner.borrow_mut() = Some(matches!(again, Ok(None)));
        Ok(String::new())
    })
    .unwrap();
    assert_eq!(inner.into_inner(), Some(true));
    assert_eq!(go(&st, &runs, &series, Pick::Button, "").0, ["b"], "the lock must be released");
}

#[test]
fn a_day_off_the_routine_runs_without_checking_anything() {
    let (st, runs) = (state("folga"), Runs::default());
    let series = routine(&st);
    let last = run(&st, &runs, (&series, "2026-12-20"), Pick::Button, |_| Ok("ok".into())).unwrap().unwrap();
    assert_eq!((last.results.len(), open_steps(&st).len()), (2, 3));
}

#[test]
fn the_clock_takes_only_routines_set_to_run_alone_and_only_once_a_day() {
    let st = state("relogio");
    let series = routine(&st);
    let mut book = st.routine_book().unwrap();
    let due = |book: &Book, day: &str| automatic(reminders_for(&st, day).unwrap(), book).len();
    assert_eq!(due(&book, THU), 1);
    book.routines.get_mut(&series).unwrap().last_auto = THU.into();
    assert_eq!((due(&book, THU), due(&book, FRI)), (0, 1), "today is done, tomorrow still comes");
    book.routines.get_mut(&series).unwrap().auto = false;
    assert_eq!(due(&book, FRI), 0);
    st.mutate(|d| super::super::edit::pause(d, &series, true, THU, 2)).unwrap().unwrap();
    book.routines.get_mut(&series).unwrap().auto = true;
    assert_eq!(due(&book, "2026-12-26"), 0, "a paused routine must not run");
    assert_eq!(st.mutate(|d| materialize(d, "2026-12-27", 3)).unwrap(), 0);
}

#[test]
fn a_vault_locked_halfway_stops_the_rest_and_what_worked_is_not_repeated() {
    let (st, runs) = (state("tranca"), Runs::default());
    let series = routine(&st);
    let tried = RefCell::new(0);
    let last = run(&st, &runs, (&series, THU), Pick::Button, |_| {
        *tried.borrow_mut() += 1;
        Ok("ok".into())
    });
    assert_eq!((last.unwrap().unwrap().results.len(), tried.into_inner()), (2, 2));
    st.mutate(|d| super::super::edit::check(d, "r1", None, false, 9)).unwrap().unwrap();
    let pages = RefCell::new(Vec::new());
    let last = run(&st, &runs, (&series, THU), Pick::Button, |a| {
        pages.borrow_mut().push(a.clone());
        if pages.borrow().len() == 2 {
            st.lock();
        }
        Ok("ok".into())
    })
    .unwrap()
    .unwrap();
    assert_eq!(last.results.len(), 2);
    st.unlock("senha-de-teste-forte").unwrap();
    assert_eq!(open_steps(&st), ["b", "c"], "the first one was written before the lock");
}

#[test]
fn a_time_or_a_day_changed_outside_the_form_does_not_make_it_run() {
    let st = state("fora");
    let series = routine(&st);
    let book = st.routine_book().unwrap();
    let due = |day: &str, book: &Book| automatic(reminders_for(&st, day).unwrap(), book).len();
    assert_eq!(due(THU, &book), 1);
    st.mutate(|d| d.tasks[0].reminder_time = Some("08:31".into())).unwrap();
    assert_eq!(due(THU, &book), 0, "another time was never agreed to");
    st.mutate(|d| d.tasks[0].reminder_time = Some("08:30".into())).unwrap();
    let mut ran = book.clone();
    ran.routines.get_mut(&series).unwrap().last_auto = THU.into();
    st.mutate(|d| d.tasks[0].day = "2026-12-23".into()).unwrap();
    assert_eq!(due(THU, &ran), 0, "a fresh copy of the same day must not run again");
}
