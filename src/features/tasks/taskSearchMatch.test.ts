import { expect, test } from "bun:test";
import type { Task } from "../../lib/api";
import { MAX_MATCH_HINTS, taskSearchMatches } from "./taskSearchMatch";

const task = (extra: Partial<Task> = {}): Task => ({
  id: "t1",
  title: "Responder o time sobre a estimativa da migração",
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});

test("an empty or whitespace query explains nothing", () => {
  expect(taskSearchMatches(task(), "")).toEqual([]);
  expect(taskSearchMatches(task(), "   ")).toEqual([]);
});

test("a title-only match is accent- and case-insensitive", () => {
  expect(taskSearchMatches(task({ title: "Revisar relatórios" }), "RELAT")).toEqual([
    { kind: "title", text: "Revisar relatórios" },
  ]);
  expect(taskSearchMatches(task({ title: "Revisar relatórios" }), "RELATÓRIO")).toEqual([
    { kind: "title", text: "Revisar relatórios" },
  ]);
  expect(taskSearchMatches(task({ title: "Revisar relatórios" }), "relatoriosx")).toEqual([]);
});

test("a subtask-only match explains the row without mentioning the title", () => {
  const taskWithSubtask = task({
    subtasks: [{ id: "s1", title: "Enviar relatório de custos", done: false }],
  });
  expect(taskSearchMatches(taskWithSubtask, "relat")).toEqual([
    { kind: "subtask", text: "Enviar relatório de custos", done: false },
  ]);
});

test("a done subtask carries done: true", () => {
  const taskWithDoneSubtask = task({
    subtasks: [{ id: "s1", title: "Enviar relatório de custos", done: true }],
  });
  expect(taskSearchMatches(taskWithDoneSubtask, "relat")).toEqual([
    { kind: "subtask", text: "Enviar relatório de custos", done: true },
  ]);
});

test("context matches explain app and wifi contexts", () => {
  const app = task({ context: { kind: "app", name: "Relatórios" } });
  expect(taskSearchMatches(app, "relat")).toEqual([{ kind: "context", text: "Relatórios" }]);
  const wifi = task({ context: { kind: "wifi", name: "Casa Relat" } });
  expect(taskSearchMatches(wifi, "relat")).toEqual([{ kind: "context", text: "Casa Relat" }]);
});

test("title, matching subtasks and context keep hints capped and ordered", () => {
  const full = task({
    title: "Relatar o status",
    subtasks: [
      { id: "s1", title: "Relatório um", done: false },
      { id: "s2", title: "Relatório dois", done: true },
      { id: "s3", title: "Relatório três", done: false },
    ],
    context: { kind: "app", name: "Relatórios" },
  });
  const parts = taskSearchMatches(full, "relat");
  expect(parts.map((part) => part.kind)).toEqual(["title", "subtask", "subtask"]);
  expect(parts).toHaveLength(1 + MAX_MATCH_HINTS);
  expect(parts[1]).toEqual({ kind: "subtask", text: "Relatório um", done: false });
  expect(parts[2]).toEqual({ kind: "subtask", text: "Relatório dois", done: true });
});

test("no match returns nothing", () => {
  expect(taskSearchMatches(task({ title: "Daily", subtasks: [] }), "relat")).toEqual([]);
});

test("unicode, long strings and #tag queries follow the folded semantics", () => {
  expect(taskSearchMatches(task({ title: "Ação de rotina" }), "acao")).toEqual([{ kind: "title", text: "Ação de rotina" }]);
  expect(taskSearchMatches(task({ title: "Ação de rotina" }), "ação")).toEqual([{ kind: "title", text: "Ação de rotina" }]);
  expect(taskSearchMatches(task({ title: "Ação de rotina" }), "acao")).toHaveLength(1);
  expect(taskSearchMatches(task({ title: "Daily", subtasks: [{ id: "s1", title: "🚀 relatório", done: false }] }), "relat")).toEqual([
    { kind: "subtask", text: "🚀 relatório", done: false },
  ]);
  const long = `${"a".repeat(295)}relat`;
  expect(long).toHaveLength(300);
  expect(taskSearchMatches(task({ title: long }), "relat")).toEqual([{ kind: "title", text: long }]);
  expect(taskSearchMatches(task({ title: "Daily #relat" }), "#relat")).toEqual([{ kind: "title", text: "Daily #relat" }]);
});
