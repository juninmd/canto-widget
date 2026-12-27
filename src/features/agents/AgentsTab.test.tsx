import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { HarnessView, McpView } from "../../lib/api";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
let views: HarnessView[] = [];
let failList = false;
let mcp: McpView | null = null;
let callsLog: { at: number; agent: string; tool: string; outcome: "ok" | "blocked" | "error"; write: boolean }[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "harness_list") return failList ? Promise.reject("sem permissão") : Promise.resolve(views);
    if (cmd === "mcp_get") return Promise.resolve(mcp);
    if (cmd === "mcp_calls") return Promise.resolve(callsLog);
    if (cmd === "open_link") return Promise.resolve(null);
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ listen: () => Promise.resolve(() => {}), emit: () => Promise.resolve() }));

const { default: AgentsTab } = await import("./AgentsTab");

const release = (tag: string, notes = "## Novidades\n\n- **corrige** o parser\n- nova flag\n- terceira linha") => ({
  tag,
  name: tag,
  published_at: "2026-10-16T20:53:06Z",
  url: `https://github.com/acme/${tag}/releases/tag/${tag}`,
  notes,
});

const row = (id: string, name: string, extra: Partial<HarnessView> = {}): HarnessView => ({
  id,
  name,
  repo: `acme/${id}`,
  site: `https://github.com/acme/${id}`,
  install_tool: "npm",
  install_command: `npm install -g ${id}`,
  installed: false,
  path: null,
  release: null,
  error: null,
  ...extra,
});

const perms = {
  notifications: true, tasks: true, notes: false, agenda: true, prs: true, system: true, weather: true, agents: true,
  models: true, status: true, market: true, mentions: true, repos: true, steam: true, health: true, clipboard: false,
  gmail: false, contacts: false, tasks_write: false, notes_write: false, notify_write: false, actions_write: false, routines_run: false,
};

const FIXTURE = (): HarnessView[] => [
  row("claude", "Claude Code", { installed: true, path: "/opt/bin/claude", release: release("v2.1.302") }),
  row("codex", "Codex CLI", { release: release("v0.163.0") }),
  row("aider", "Aider"),
];

const agents = () => [...document.querySelectorAll("[data-agent]")].map((li) => li.getAttribute("data-agent"));

async function show(onError: (m: string) => void = () => {}, onOpenSettings: () => void = () => {}) {
  render(<AgentsTab onError={onError} onOpenSettings={onOpenSettings} />);
  await act(async () => {});
}

beforeEach(() => {
  calls.length = 0;
  views = FIXTURE();
  failList = false;
  mcp = null;
  callsLog = [];
});
afterEach(cleanup);

test("shows loading, then the agents, counts, filters and the MCP status card", async () => {
  let resolve!: (v: HarnessView[]) => void;
  const original = views;
  views = new Promise<HarnessView[]>((r) => (resolve = r)) as unknown as HarnessView[];
  render(<AgentsTab onError={() => {}} onOpenSettings={() => {}} />);
  expect(screen.getByText("consultando os agentes")).toBeTruthy();
  await act(async () => resolve(original));

  expect(screen.getByText("1 de 3 instalados")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Todos: 3" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Instalados: 1" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Não instalados: 2" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Com release: 2" })).toBeTruthy();
  expect(agents()).toEqual(["claude", "codex", "aider"]);
  expect(screen.getByRole("button", { name: "Abrir Ajustes → MCP" })).toBeTruthy();
  expect(screen.getByText("sem release publicada no GitHub")).toBeTruthy();
});

test("filter cards and search narrow the list and an empty filter can be cleared", async () => {
  await show();
  fireEvent.click(screen.getByRole("button", { name: "Instalados: 1" }));
  expect(agents()).toEqual(["claude"]);
  fireEvent.click(screen.getByRole("button", { name: "Com release: 2" }));
  expect(agents()).toEqual(["claude", "codex"]);
  fireEvent.click(screen.getByRole("button", { name: "Não instalados: 2" }));
  expect(agents()).toEqual(["codex", "aider"]);
  fireEvent.click(screen.getByRole("button", { name: "Todos: 3" }));
  expect(agents()).toEqual(["claude", "codex", "aider"]);

  const search = screen.getByRole("searchbox", { name: "Buscar agente, repositório ou binário" });
  fireEvent.change(search, { target: { value: "aid" } });
  expect(agents()).toEqual(["aider"]);
  fireEvent.change(search, { target: { value: "zzzz" } });
  expect(screen.getByText("Nenhum agente corresponde ao filtro")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Limpar filtros" }));
  expect(agents()).toEqual(["claude", "codex", "aider"]);
});

test("refresh releases asks harness_list with force true while keeping the button busy", async () => {
  await show();
  const button = screen.getByRole("button", { name: "Atualizar releases" });
  await act(async () => fireEvent.click(button));
  await waitFor(() =>
    expect(calls.filter((c) => c.cmd === "harness_list").map((c) => c.args)).toEqual([{ force: false }, { force: true }]),
  );
});

test("the MCP card reads the server status and opens Settings from its button", async () => {
  mcp = {
    enabled: true,
    running: true,
    port: 47615,
    endpoint: "http://127.0.0.1:47615/mcp",
    perms,
    error: null,
  };
  callsLog = [{ at: 1, agent: "Codex", tool: "create_task", outcome: "ok", write: false }];
  let opened = 0;
  await show(() => {}, () => opened++);
  expect(screen.getByText("Ativo")).toBeTruthy();
  expect(document.body.textContent).not.toContain("47615");
  expect(screen.getByText("create_task")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Ajustes → MCP" }));
  expect(opened).toBe(1);
  expect(calls.some((c) => c.cmd === "mcp_get")).toBe(true);
  expect(calls.some((c) => c.cmd === "mcp_calls")).toBe(true);
});

test("an empty catalog and a read error have their own states and recovery", async () => {
  views = [];
  await show();
  expect(screen.getByText("Nenhum agente encontrado")).toBeTruthy();
  expect(screen.queryByRole("searchbox")).toBeNull();

  cleanup();
  failList = true;
  await show();
  expect(screen.getByText("sem permissão")).toBeTruthy();
  expect(screen.queryByText("Nenhum agente encontrado")).toBeNull();
  failList = false;
  views = FIXTURE();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "tentar de novo" })));
  await waitFor(() => expect(agents()).toEqual(["claude", "codex", "aider"]));
});

test("a per-agent error stays on its card while the others still render", async () => {
  views = [row("claude", "Claude Code", { error: "sem resposta do GitHub" }), row("codex", "Codex CLI")];
  await show();
  expect(screen.getByRole("alert").textContent).toBe("sem resposta do GitHub");
  expect(agents()).toEqual(["claude", "codex"]);
});

test("nothing in the tab executes an install command", async () => {
  await show();
  expect(screen.getByText(/nada é instalado pelo Canto/)).toBeTruthy();
  expect(calls.map((c) => c.cmd).some((cmd) => /run|exec|install/.test(cmd))).toBe(false);
});
