import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../lib/api";

type Call = { target: string; query: string; hit?: Record<string, unknown> };
let data: Record<string, unknown> = {};
let hold: Record<string, Promise<unknown>> = {};
let rejections: Record<string, string> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    if (cmd in rejections) return Promise.reject(rejections[cmd]);
    if (cmd in hold) return hold[cmd];
    if (cmd === "repos_cached") return Promise.resolve(args?.forge === "github" ? data.repos_cached ?? [] : []);
    if (cmd in data) return Promise.resolve(data[cmd]);
    if (cmd === "notes_search") return Promise.resolve({ total: 0, items: [] });
    if (cmd === "clip_list") return Promise.resolve({ items: [], max_pinned: 0 });
    if (cmd === "reads_get") return Promise.resolve({ feeds: [], items: [], fetched_at: 0 });
    if (cmd === "gmail_summary") return Promise.resolve({ unread: 0, important: [] });
    if (cmd === "gdrive_list") return Promise.resolve({ files: [], next: "" });
    if (cmd === "contacts_list") return Promise.resolve({ total: 0, items: [] });
    return Promise.resolve([]);
  },
}));

const { default: GlobalSearch } = await import("./GlobalSearch");

const task = (id: string, title: string, extra: object = {}) => ({ id, title, done: false, day: "2026-09-20", created_at: 1, updated_at: 1, ...extra });
const note = (id: string, title: string) => ({ id, title, body: "", tags: [], created_at: 1, updated_at: 1 });
const event = (id: string, title: string, extra: Partial<AgendaItem> = {}): AgendaItem => ({
  id, title, start: "", end: "", all_day: false, location: "", meet: "", link: "", ...extra,
});

afterEach(() => {
  cleanup();
  data = {};
  hold = {};
  rejections = {};
});

async function wait(ms = 250) {
  await act(async () => {
    await new Promise((r) => setTimeout(r, ms));
  });
}

function mount(props: Partial<React.ComponentProps<typeof GlobalSearch>> = {}) {
  const navs: Call[] = [];
  const errors: string[] = [];
  render(
    <GlobalSearch
      today="2026-09-20"
      privacy={false}
      onNavigate={(target, query, hit) => navs.push({ target, query, hit: hit as Record<string, unknown> | undefined })}
      onClose={() => {}}
      onError={(m) => errors.push(m)}
      {...props}
    />,
  );
  return { navs, errors, input: screen.getByRole("searchbox", { name: "busca global" }) };
}

function seedAll() {
  data = {
    tasks_for_day: [task("t1", "Tarefa teste")],
    tasks_range: [{ day: "2026-09-18", tasks: [task("t2", "Tarefa teste na semana", { day: "2026-09-18" })] }],
    notes_search: { total: 1, items: [note("n1", "Nota teste")] },
    clip_list: { items: [{ id: "c1", preview: "clip teste", chars: 9, kept: 9, truncated: false, copied_at: 1, pinned: false }], max_pinned: 100 },
    transcripts_list: [{ name: "teste.md", modified_at: 1, size: 1, preview: "" }],
    repos_cached: [{ repos: [{ full_name: "exemplo/teste", description: "" }] }],
    routines_list: [{ series: "r1", title: "Rotina teste", steps: [] }],
    alert_payload: [event("a1", "Aviso teste")],
    reads_get: { feeds: [], items: [{ id: "rd1", title: "Leitura teste", source: "", summary: "" }], fetched_at: 0 },
    gmail_summary: { unread: 1, important: [{ id: "m1", from: "ana@example.com", subject: "Mail teste", snippet: "" }] },
    gdrive_list: { files: [{ id: "d1", name: "Arquivo teste", editor: "" }], next: "" },
    contacts_list: { total: 1, items: [{ id: "k1", name: "Contato teste", emails: [], phones: [] }] },
  };
}

test("every source row carries its exact target and item metadata", async () => {
  seedAll();
  const { navs, input } = mount({ agenda: [event("e1", "Evento teste", { meet: "https://meet.example.com/teste" })] });
  fireEvent.change(input, { target: { value: "teste" } });
  await wait();

  for (const label of ["rotinas →", "avisos →", "leituras →", "Gmail →", "Drive →", "contatos →"]) {
    expect(screen.getByRole("button", { name: label })).toBeTruthy();
  }
  expect(screen.getByRole("button", { name: "Tarefa teste" }).getAttribute("data-first-result")).toBe("");
  expect(document.querySelectorAll('[data-row="group"]').length).toBeGreaterThan(0);
  expect(document.querySelectorAll('[data-row="result"]').length).toBeGreaterThan(5);

  const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
  click("Tarefa teste");
  click("Tarefa teste na semana");
  click("Evento teste");
  click("Nota teste");
  click("teste.md");
  click("clip teste");
  click("Rotina teste");
  click("Aviso teste");
  click("Leitura teste");
  click("Mail teste");
  click("Arquivo teste");
  click("Contato teste");
  click("exemplo/teste");
  click("notas →");

  expect(navs.map((n) => [n.target, n.query, n.hit?.itemId ?? null])).toEqual([
    ["tasks", "teste", "t1"],
    ["planner", "teste", "t2"],
    ["agenda", "teste", "e1"],
    ["notes", "teste", "n1"],
    ["transcripts", "teste", "teste.md"],
    ["clipboard", "teste", "c1"],
    ["routines", "teste", "r1"],
    ["alerts", "teste", "a1"],
    ["reads", "teste", "rd1"],
    ["gmail", "teste", "m1"],
    ["gdrive", "teste", "d1"],
    ["contacts", "teste", "k1"],
    ["github", "teste", null],
    ["notes", "teste", null],
  ]);
  expect(navs[1].hit?.day).toBe("2026-09-18");
  expect(navs[2].hit?.meet).toBe("https://meet.example.com/teste");
  expect((navs[3].hit?.note as { title: string }).title).toBe("Nota teste");
  expect(navs[13].hit).toBeUndefined();
});

test("Enter opens the first result, never the group header above it", async () => {
  const { navs, input } = mount({ agenda: [event("e1", "Evento teste")] });
  fireEvent.change(input, { target: { value: "teste" } });
  await wait();
  expect(document.querySelector('[data-row="group"]')).toBeTruthy();
  fireEvent.keyDown(input, { key: "Enter" });
  expect(navs).toHaveLength(1);
  expect(navs[0].target).toBe("agenda");
  expect(navs[0].hit?.itemId).toBe("e1");
});

test("new sources are capped at five rows", async () => {
  data.contacts_list = {
    total: 6,
    items: Array.from({ length: 6 }, (_, i) => ({ id: `k${i}`, name: `Contato teste ${i}`, emails: [], phones: [] })),
  };
  const { input } = mount();
  fireEvent.change(input, { target: { value: "teste" } });
  await wait();
  expect(screen.getByRole("button", { name: "Contato teste 0" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Contato teste 4" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Contato teste 5" })).toBeNull();
});

test("nada encontrado waits for a slow new source before appearing", async () => {
  let release!: (v: unknown) => void;
  hold.contacts_list = new Promise((resolve) => (release = resolve));
  const { input } = mount();
  fireEvent.change(input, { target: { value: "teste" } });
  await wait();
  expect(screen.getByRole("status").textContent).toBe("");
  await act(async () => release({ total: 0, items: [] }));
  await wait(20);
  expect(screen.getByRole("status").textContent).toBe("nada encontrado");
});

test("a failing new source is silent and privacy blurs its rows", async () => {
  rejections.contacts_list = "conecte o Google";
  data.reads_get = { feeds: [], items: [{ id: "rd1", title: "Leitura teste", source: "", summary: "" }], fetched_at: 0 };
  const { input, errors } = mount({ privacy: true });
  fireEvent.change(input, { target: { value: "teste" } });
  await wait();
  expect(errors).toEqual([]);
  expect(screen.getByRole("button", { name: "Leitura teste" }).className).toContain("blur-sm");
});
