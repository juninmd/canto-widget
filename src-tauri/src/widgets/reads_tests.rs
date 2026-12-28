use super::*;
use crate::dev::ports::PortEntry;
use crate::model::Task;
use crate::widgets::sources::{due, Slow, Source, Sources};
use std::time::Duration;

#[test]
fn todays_open_tasks_come_in_the_tabs_order() {
    let task = |id: &str, day: &str, done: bool, order: i64| Task {
        id: id.into(),
        title: format!("tarefa\n{id}"),
        day: day.into(),
        done,
        order: Some(order),
        ..Default::default()
    };
    let d = VaultData {
        tasks: vec![
            task("c", "2026-12-28", false, 3),
            task("a", "2026-12-28", false, 1),
            task("done", "2026-12-28", true, 0),
            task("other", "2026-12-27", false, 0),
        ],
        ..Default::default()
    };
    let (lines, open) = open_tasks(&d, "2026-12-28");
    assert_eq!(open, 2);
    assert_eq!(lines.iter().map(|t| t.id.as_str()).collect::<Vec<_>>(), ["a", "c"]);
    assert_eq!(lines[0].title, "tarefa a", "one line, whatever was pasted");
}

#[test]
fn only_dev_servers_are_listed_once_each() {
    let port = |port: u16, proto: &str, cwd: &str| PortEntry {
        port,
        proto: proto.into(),
        cwd: cwd.into(),
        name: "node".into(),
        addr: "127.0.0.1".into(),
        pid: 1,
        ppid: 0,
        cmd: String::new(),
        mem: 0,
        exposed: false,
    };
    let list = dev_ports(vec![
        port(5173, "TCP", "/home/ana/loja"),
        port(5173, "TCP", "/home/ana/loja"),
        port(3000, "TCP", "/home/ana/api"),
        port(5353, "UDP", "/home/ana/api"),
        port(631, "TCP", "/home/ana/api"),
        port(8080, "TCP", ""),
    ]);
    let seen: Vec<_> = list.iter().map(|p| (p.port, p.project.as_str())).collect();
    assert_eq!(seen, [(3000, "api"), (5173, "loja")]);
}

fn source(private: bool) -> Source {
    Source { item: "tasks", every: Duration::from_secs(5), private, read: |_| None }
}

#[test]
fn a_source_waits_its_turn_a_widget_and_an_open_vault() {
    let late = Some(Duration::from_secs(9));
    assert!(due(true, true, &source(true), None) && due(true, true, &source(true), late));
    assert!(!due(true, true, &source(true), Some(Duration::from_secs(1))));
    assert!(!due(false, true, &source(true), late), "nobody looks");
    assert!(!due(true, false, &source(true), late), "locked");
    assert!(due(true, false, &source(false), late), "the weather is nobody's secret");
}

#[test]
fn a_failed_reading_keeps_the_last_one_and_says_so() {
    let sources = Sources::default();
    let line = TaskLine { id: "a".into(), title: "x".into(), at: None };
    assert!(sources.settle("tasks", Some(Box::new(move |s: &mut Slow| s.tasks = vec![line]))));
    assert!(sources.settle("tasks", None));
    let now = sources.view();
    assert_eq!(now.tasks.len(), 1);
    assert!(now.failed.contains("tasks") && now.ready.contains("tasks"));
    assert!(!sources.settle("tasks", None), "the same news twice wakes nobody");
    assert!(now.public().tasks.is_empty(), "behind a locked vault nothing private is left");
}

#[test]
fn a_lock_forgets_the_private_and_keeps_what_is_known_of_the_rest() {
    let sources = Sources::default();
    sources.settle("market", None);
    sources.settle("prs", None);
    *sources.clips.lock_safe() = "rev".into();
    sources.forget_private();
    let now = sources.view();
    assert_eq!((now.ready.len(), now.failed.len()), (1, 1), "a failed market stays failed, not back to reading");
    assert!(now.ready.contains("market"));
    assert!(sources.clips.lock_safe().is_empty(), "the clips are read again after the unlock");
}
