import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { McpCall, McpView } from "../../lib/api";
import McpStatusCard from "./McpStatusCard";

const perms = {
  notifications: true, tasks: true, notes: false, agenda: true, prs: true, system: true, weather: true, agents: true,
  models: true, status: true, market: true, mentions: true, repos: true, steam: true, health: true, clipboard: false,
  gmail: false, contacts: false, tasks_write: false, notes_write: false, notify_write: false, actions_write: false, routines_run: false,
};

const mcp = (extra: Partial<McpView> = {}): McpView => ({
  enabled: true,
  running: true,
  port: 47615,
  endpoint: "http://127.0.0.1:47615/mcp",
  perms,
  error: null,
  ...extra,
});

const call = (extra: Partial<McpCall> = {}): McpCall => ({ at: 1, agent: "Codex", tool: "create_task", outcome: "ok", write: false, ...extra });

afterEach(cleanup);

test("active card masks the endpoint, summarizes the latest calls and opens Settings", () => {
  let opened = 0;
  render(
    <McpStatusCard
      view={mcp()}
      calls={[
        call({ at: 0, tool: "oldest" }),
        call({ at: 1, tool: "old" }),
        call({ at: 2, agent: "Claude Code", tool: "search_notes", outcome: "blocked", write: true }),
        call({ at: 3, tool: "get_agenda" }),
      ]}
      loading={false}
      error=""
      onOpenSettings={() => opened++}
    />,
  );
  expect(screen.getByText("Servidor MCP")).toBeTruthy();
  expect(screen.getByText("Ativo")).toBeTruthy();
  expect(document.body.textContent).not.toContain("47615");
  expect(document.body.textContent).not.toContain("/mcp");
  expect(document.body.textContent).toContain("••••");
  expect(screen.getByText("Claude Code")).toBeTruthy();
  expect(screen.getByText("search_notes")).toBeTruthy();
  expect(screen.getByText("bloqueada")).toBeTruthy();
  expect(screen.queryByText("oldest")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Abrir Ajustes → MCP" }));
  expect(opened).toBe(1);
});

test("inactive card says so, with no recent calls and no settings controls duplicated", () => {
  render(
    <McpStatusCard
      view={mcp({ enabled: false, running: false })}
      calls={null}
      loading={false}
      error=""
      onOpenSettings={() => {}}
    />,
  );
  expect(screen.getByText("Inativo")).toBeTruthy();
  expect(screen.queryByText("Últimas chamadas")).toBeNull();
  expect(screen.queryByRole("switch")).toBeNull();
  expect(screen.getByRole("button", { name: "Abrir Ajustes → MCP" })).toBeTruthy();
});

test("an empty call log says so, and a read error is shown as an alert", () => {
  render(
    <McpStatusCard view={mcp()} calls={[]} loading={false} error="" onOpenSettings={() => {}} />,
  );
  expect(screen.getByText("Sem chamadas recentes")).toBeTruthy();
  cleanup();
  render(
    <McpStatusCard view={null} calls={null} loading={false} error="sem permissão" onOpenSettings={() => {}} />,
  );
  expect(screen.getByRole("alert").textContent).toBe("sem permissão");
  expect(screen.getByRole("button", { name: "Abrir Ajustes → MCP" })).toBeTruthy();
});
