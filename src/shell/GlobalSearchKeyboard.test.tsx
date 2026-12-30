import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../lib/api";

let tasks: unknown[] = [];
let notes: unknown[] = [];
let clips: unknown[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    if (cmd === "tasks_for_day") return Promise.resolve(tasks);
    if (cmd === "tasks_range") return Promise.resolve([]);
    if (cmd === "notes_search") return Promise.resolve({ total: notes.length, items: notes });
    if (cmd === "clip_list") return Promise.resolve({ items: clips, max_pinned: 0 });
    if (cmd === "transcripts_list") return Promise.resolve([]);
    if (cmd === "repos_cached") return Promise.resolve([]);
    return Promise.resolve(null);
  },
}));

const { default: GlobalSearch } = await import("./GlobalSearch");

afterEach(() => {
  cleanup();
  tasks = [];
  notes = [];
  clips = [];
});

const meeting = (id: string, title: string): AgendaItem => ({ id, title, start: "", end: "", all_day: false, location: "", meet: "", link: "" });

async function wait(ms: number) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });
}

function mount(onNavigate: (target: string, query: string) => void = () => {}, agenda: AgendaItem[] = []) {
  render(
    <GlobalSearch today="2026-09-20" privacy={false} agenda={agenda} onNavigate={onNavigate} onClose={() => {}} onError={() => {}} />,
  );
  return screen.getByRole("searchbox", { name: "busca global" });
}

test("Enter in the searchbox opens the first result with the trimmed query", async () => {
  tasks = [{ id: "t1", title: "Revisar relatório", done: false, day: "2026-09-20", created_at: 1, updated_at: 1 }];
  const jumps: [string, string][] = [];
  const input = mount((target, query) => jumps.push([target, query]));
  fireEvent.change(input, { target: { value: " relat " } });
  await wait(200);
  fireEvent.keyDown(input, { key: "Enter" });
  expect(jumps).toEqual([["tasks", "relat"]]);
});

test("Enter with an empty query or no results does not navigate", async () => {
  const jumps: [string, string][] = [];
  const input = mount((target, query) => jumps.push([target, query]));
  fireEvent.keyDown(input, { key: "Enter" });
  expect(jumps).toEqual([]);

  fireEvent.change(input, { target: { value: "zzzznaoexiste" } });
  await wait(200);
  fireEvent.keyDown(input, { key: "Enter" });
  expect(jumps).toEqual([]);
});

test("arrows walk only the results, skipping group headers, and a focused row keeps its own action", async () => {
  const jumps: [string, string][] = [];
  const input = mount((target, query) => jumps.push([target, query]), [
    meeting("e1", "Reunião A"),
    meeting("e2", "Reunião B"),
  ]);
  fireEvent.change(input, { target: { value: "reuniao" } });
  await wait(200);
  input.focus();
  fireEvent.keyDown(input, { key: "ArrowDown" });
  const first = screen.getByRole("button", { name: "Reunião A" });
  expect(document.activeElement).toBe(first);
  fireEvent.keyDown(first, { key: "ArrowDown" });
  const second = screen.getByRole("button", { name: "Reunião B" });
  expect(document.activeElement).toBe(second);
  fireEvent.keyDown(second, { key: "ArrowUp" });
  expect(document.activeElement).toBe(first);
  fireEvent.keyDown(first, { key: "Enter" });
  fireEvent.click(first);
  expect(jumps).toEqual([["agenda", "reuniao"]]);
});

test("matches are highlighted ignoring accents and case, while #tag queries are left plain", async () => {
  const input = mount(() => {}, [meeting("e1", "Reunião de Planejamento")]);
  fireEvent.change(input, { target: { value: "reuniao" } });
  await wait(200);
  const mark = screen.getByText("Reunião");
  expect(mark.tagName).toBe("MARK");

  fireEvent.change(input, { target: { value: "#tag" } });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  notes = [{ id: "n1", title: "#tag importante", body: "", tags: [], created_at: 1, updated_at: 1 }];
  fireEvent.change(input, { target: { value: "#tag " } });
  await wait(200);
  expect(screen.getByRole("button", { name: "#tag importante" })).toBeTruthy();
  expect(screen.queryAllByRole("mark").length).toBe(0);
});

test("nada encontrado lives in a status region only after settling, and the key hint stays visible", async () => {
  const input = mount();
  const hint = "↑↓ escolhe um resultado, Enter abre, Esc fecha";
  expect(screen.getByText(hint)).toBeTruthy();
  expect(screen.getByRole("status").textContent).toBe("");

  fireEvent.change(input, { target: { value: "vazio" } });
  await wait(200);
  expect(screen.getByRole("status").textContent).toBe("nada encontrado");
  expect(screen.getByText(hint)).toBeTruthy();
});
