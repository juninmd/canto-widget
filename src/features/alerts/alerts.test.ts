import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { kindOf, outcomeLabel, prLabel, privateFree, resolvedToday, sortAlerts, toneOf } from "./alerts";

const item = (id: string): AgendaItem => ({ id, title: id, start: "", end: "", all_day: false, location: "", meet: "", link: "" });

test("the outcome is named after what the alert was about", () => {
  const meeting = { ...item("e1"), meet: "https://meet.example.com/a" };
  expect(outcomeLabel(meeting, "done")).toBe("entrou no Meet");
  expect(outcomeLabel(item("task:t1"), "done")).toBe("tarefa concluída");
  expect(outcomeLabel(item("pr:acme/atlas#4"), "done")).toBe("PR aberto");
  expect(outcomeLabel(meeting, "snoozed")).toBe("adiado");
  expect(outcomeLabel(meeting, "closed")).toBe("fechado");
  expect(outcomeLabel(item("status:github"), "muted")).toBe("silenciado");
});

test("only what happened since local midnight counts as resolved today", () => {
  const now = new Date(2026, 8, 30, 15, 0, 0);
  const at = (d: Date) => ({ item: item("e1"), outcome: "closed" as const, at: d.getTime() });
  const list = [at(new Date(2026, 8, 30, 0, 0, 1)), at(new Date(2026, 8, 29, 23, 59, 59)), at(new Date(2026, 8, 30, 14, 0, 0))];
  expect(resolvedToday(list, now)).toHaveLength(2);
});

test("own-work alerts are named by their tag and good news is calmer than a red CI or a conflict", () => {
  const pr = (tag: string): AgendaItem => ({ ...item(`pr:${tag}:o/r#1`), tag });
  const names: Record<string, string> = {
    ci: "CI falhou",
    stalled: "sem revisão",
    approved: "aprovado",
    changes: "mudanças pedidas",
    ready: "pronto para merge",
    conflict: "conflito",
    comment: "novo comentário",
    reply: "resposta",
    assigned: "atribuído a você",
    updates: "novidades",
  };
  for (const [tag, label] of Object.entries(names)) expect(prLabel(tag)).toBe(label);
  expect(prLabel(undefined)).toBe("sem revisão");
  expect(prLabel("algo-novo")).toBe("sem revisão");
  expect([toneOf(pr("ci")), toneOf(pr("conflict"))]).toEqual(["danger", "danger"]);
  expect([toneOf(pr("stalled")), toneOf(pr("changes"))]).toEqual(["warn", "warn"]);
  expect(["approved", "ready", "comment", "reply", "assigned", "updates"].map((t) => toneOf(pr(t)))).toEqual(Array(6).fill("accent"));
  const order = sortAlerts([pr("approved"), pr("changes"), pr("conflict")]).map((e) => e.tag);
  expect(order).toEqual(["conflict", "changes", "approved"]);
});

test("the morning summary is its own calm kind, ranked after a red CI and named when dismissed", () => {
  const digest: AgendaItem = { ...item("digest:morning:2026-10-12"), tag: "digest" };
  expect(kindOf(digest)).toBe("digest");
  expect(toneOf(digest)).toBe("accent");
  expect(outcomeLabel(digest, "done")).toBe("resumo visto");
  const ci: AgendaItem = { ...item("pr:ci:o/r#1"), tag: "ci" };
  expect(sortAlerts([digest, ci]).map((e) => e.id)).toEqual(["pr:ci:o/r#1", "digest:morning:2026-10-12"]);
});

test("a slim meeting is safe to ring over the lock screen and rich details are not", () => {
  const slim: AgendaItem = { ...item("evt-arch"), title: "Revisão de arquitetura", location: "Sala Orion", meet: "https://meet.example.com/abc" };
  expect(privateFree(slim)).toBe(true);
  expect(privateFree({ ...slim, id: "status:aurora", description: "Armazenamento: leituras falhando em uma região", tag: "critical" })).toBe(true);
  expect(privateFree({ ...slim, id: "weather:rain", description: "Leve um guarda-chuva", organizer: "20 mm" })).toBe(true);
  for (const id of ["task:t1", "pr:ci:acme/atlas#1", "mention:m1", "digest:morning", "invite:evt-2", "birthday:today"]) {
    expect(privateFree({ ...slim, id })).toBe(false);
  }
  for (const extra of [
    { organizer: "Ana Exemplo" },
    { organizer_email: "ana@example.com" },
    { creator: "Ana Exemplo" },
    { description: "Pauta confidencial" },
    { description_html: "<b>Pauta</b>" },
    { guests: 300 },
    { attachments: [{ title: "Notas", url: "https://example.com", mime: "" }] },
    { response: "accepted" as const },
    { attendees: [{ name: "Ana", email: "ana@example.com", response: "accepted" as const, organizer: false, optional: false, me: false }] },
    { tag: "ci" },
    { sender: { name: "Ana", login: "ana", avatar: "" } },
    { calendar: "Trabalho" },
    { people: [{ name: "Ana", nickname: "", phones: [], photo: "", age: null }] },
  ]) {
    expect(privateFree({ ...slim, ...extra })).toBe(false);
  }
});

test("weather alerts warn, and a severe one goes to the top in the danger tone", () => {
  const rain: AgendaItem = item("weather:rain");
  const storm: AgendaItem = { ...item("weather:storm"), tag: "severe" };
  expect(kindOf(rain)).toBe("weather");
  expect([toneOf(rain), toneOf(storm)]).toEqual(["warn", "danger"]);
  expect(sortAlerts([rain, storm]).map((e) => e.id)).toEqual(["weather:storm", "weather:rain"]);
});
