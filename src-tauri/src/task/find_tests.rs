use super::*;
use crate::model::Repeat;

fn task(id: &str, title: &str, day: &str) -> Task {
    Task { id: id.into(), title: title.into(), day: day.into(), created_at: 1, updated_at: 1, ..Default::default() }
}

#[test]
fn an_exact_id_match_comes_first_even_when_its_title_does_not_match() {
    let all = vec![task("t1", "Revisar o PR", "2026-10-09"), task("t2", "Revisar a nota", "2026-10-09")];
    let found = find_tasks(&all, "t2", 5);
    assert_eq!(found.iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["t2"]);
    assert_eq!(find_tasks(&all, "  t2  ", 5)[0].id, "t2");
}

#[test]
fn titles_match_ignoring_case_and_accents() {
    let all = vec![
        task("a", "Pauta da Reunião", "2026-10-09"),
        task("b", "Revisão do contrato", "2026-12-18"),
        task("c", "Almoço com o time", "2026-10-09"),
    ];
    assert_eq!(find_tasks(&all, "reuniao", 5).iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["a"]);
    assert_eq!(find_tasks(&all, "REVISAO", 5).iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["b"]);
    assert_eq!(find_tasks(&all, "almoco", 5).iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["c"]);
}

#[test]
fn an_empty_query_returns_nothing() {
    let all = vec![task("a", "Revisar o PR", "2026-10-09")];
    assert!(find_tasks(&all, "", 5).is_empty());
    assert!(find_tasks(&all, "   ", 5).is_empty());
    assert!(find_tasks(&all, "revisar", 0).is_empty());
}

#[test]
fn the_result_is_bounded_and_far_days_are_found() {
    let all: Vec<Task> = (0..10)
        .map(|i| task(&format!("t{i}"), &format!("Revisar {i}"), if i == 9 { "2027-01-15" } else { "2026-10-09" }))
        .collect();
    assert_eq!(find_tasks(&all, "revisar", 3).len(), 3);
    assert_eq!(find_tasks(&all, "revisar", 99).len(), 10);
    assert!(find_tasks(&all, "revisar", 99).iter().any(|t| t.day == "2027-01-15"));
    assert_eq!(limit_of(None), 5);
    assert_eq!(limit_of(Some(99)), 25);
    assert_eq!(limit_of(Some(0)), 0);
}

#[test]
fn done_tasks_stay_findable_while_paused_open_tasks_stay_hidden() {
    let mut done = task("done", "Enviar relatório", "2026-10-09");
    done.done = true;
    let mut paused = task("paused", "Enviar relatório de rotina", "2026-10-09");
    paused.paused = true;
    let mut paused_done = task("paused-done", "Enviar relatório arquivado", "2026-10-09");
    paused_done.paused = true;
    paused_done.done = true;
    let all = vec![done, paused, paused_done];
    let found = find_tasks(&all, "relatorio", 5);
    let ids: Vec<&str> = found.iter().map(|t| t.id.as_str()).collect();
    assert!(ids.contains(&"done"));
    assert!(ids.contains(&"paused-done"));
    assert!(!ids.contains(&"paused"));
    assert!(find_tasks(&all, "paused", 5).is_empty());
}

#[test]
fn repeated_series_instances_and_their_template_are_all_returned() {
    let mut base = task("daily", "Daily", "2026-10-08");
    base.repeat = Some(Repeat::Daily);
    base.series = Some("daily".into());
    let mut first = task("daily-2026-10-08", "Daily", "2026-10-08");
    first.series = Some("daily".into());
    let mut second = task("daily-2026-10-09", "Daily", "2026-10-09");
    second.series = Some("daily".into());
    let all = vec![base, first, second];
    let found = find_tasks(&all, "daily", 5);
    assert_eq!(
        found.iter().map(|t| t.id.as_str()).collect::<Vec<_>>(),
        ["daily", "daily-2026-10-08", "daily-2026-10-09"]
    );
    assert_eq!(find_tasks(&all, "daily-2026-10-09", 1).len(), 1);
}
