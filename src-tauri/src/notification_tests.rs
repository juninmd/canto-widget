use super::*;

fn event(id: &str, location: &str) -> AgendaItem {
    AgendaItem {
        id: id.into(),
        title: "Daily do time".into(),
        start: String::new(),
        end: String::new(),
        all_day: false,
        location: location.into(),
        meet: String::new(),
        link: String::new(),
        ..Default::default()
    }
}

#[test]
fn task_reminder_announces_itself_as_a_task() {
    assert_eq!(content(&event("task:abc", "")), ("Lembrete de tarefa", "Daily do time".into()));
}

#[test]
fn meeting_carries_the_location_when_present() {
    assert_eq!(content(&event("ev1", "Sala 3")).1, "Daily do time · Sala 3");
    assert_eq!(content(&event("ev1", "  ")), ("Reunião começando", "Daily do time".into()));
}

#[test]
fn own_pr_alerts_say_which_case_and_name_the_pr() {
    let pr = |tag: &str| AgendaItem {
        id: "pr:ci:acme/atlas#12".into(),
        title: "Corrige o parser".into(),
        organizer: "acme/atlas#12".into(),
        tag: tag.into(),
        ..Default::default()
    };
    assert_eq!(content(&pr("ci")), ("CI falhou", "acme/atlas#12 Corrige o parser".into()));
    assert_eq!(content(&pr("stalled")).0, "PR sem revisão");
}

#[test]
fn the_morning_summary_reads_as_one_line() {
    let digest = AgendaItem {
        id: "digest:morning:2026-10-12".into(),
        title: "Resumo do dia".into(),
        description: "3 reuniões\n2 tarefas abertas".into(),
        ..Default::default()
    };
    assert_eq!(content(&digest), ("Resumo do dia", "3 reuniões · 2 tarefas abertas".into()));
}

#[test]
fn the_newer_own_work_alerts_carry_what_was_said() {
    let pr = |tag: &str, description: &str| AgendaItem {
        id: format!("pr:{tag}:acme/atlas#12"),
        title: "Corrige o parser".into(),
        organizer: "acme/atlas#12".into(),
        tag: tag.into(),
        description: description.into(),
        ..Default::default()
    };
    assert_eq!(
        content(&pr("comment", "@ana: pode\n revisar?")),
        ("Novo comentário", "acme/atlas#12 Corrige o parser\n@ana: pode revisar?".into())
    );
    assert_eq!(content(&pr("approved", "")).0, "PR aprovado");
    assert_eq!(content(&pr("changes", "x")).0, "Mudanças pedidas");
    assert_eq!(content(&pr("ready", "x")).0, "Pronto para merge");
    assert_eq!(content(&pr("conflict", "x")).0, "Conflito no PR");
    assert_eq!(content(&pr("reply", "x")).0, "Resposta na conversa");
    assert_eq!(
        content(&pr("assigned", "Este PR foi atribuído a você")),
        ("Atribuído a você", "acme/atlas#12 Corrige o parser".into()),
        "an assignment says it in the title"
    );
    assert_eq!(content(&pr("updates", "a\nb")).0, "Novidades nos seus PRs");
    assert_eq!(
        content(&pr("others", "@pranshu abriu este PR em acme/atlas.")),
        ("PR de terceiro", "acme/atlas#12 Corrige o parser\n@pranshu abriu este PR em acme/atlas.".into())
    );
}

#[test]
fn a_birthday_says_who_and_the_age_in_one_line() {
    let birthday = AgendaItem {
        id: "birthday:today:2026-10-12".into(),
        title: "2 aniversários hoje".into(),
        description: "Ana (faz 30 anos)\nBia".into(),
        ..Default::default()
    };
    assert_eq!(content(&birthday), ("Aniversário", "2 aniversários hoje · Ana (faz 30 anos) · Bia".into()));
}
