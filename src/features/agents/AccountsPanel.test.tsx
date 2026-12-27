import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgentAccount, AgentsView } from "../../lib/api";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
const heard = new Map<string, () => void>();
let view: AgentsView;
let refuse = "";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    return cmd !== "agents_list" && refuse ? Promise.reject(refuse) : Promise.resolve(view);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: () => void) => {
    heard.set(event, cb);
    return Promise.resolve(() => {});
  },
  emit: () => Promise.resolve(),
}));
const { default: AccountsPanel } = await import("./AccountsPanel");

const account = (over: Partial<AgentAccount> = {}): AgentAccount => ({ id: "a", tool: "claude", tool_name: "Claude Code", name: "trabalho", place: "/x/.claude", on: true, meters: [], error: "", own_status_line: false, ...over });

beforeEach(() => {
  calls.length = 0;
  refuse = "";
  view = { accounts: [], sessions: [] };
});
afterEach(cleanup);

const open = async () => {
  render(<AccountsPanel />);
  await act(async () => {});
};
const click = (name: string) => act(async () => void fireEvent.click(screen.getByText(name)));
const last = (cmd: string) => calls.filter((c) => c.cmd === cmd).at(-1)?.args;

test("the form says which file of the tool changes before anything is written", async () => {
  await open();
  await click("Adicionar conta");
  expect(document.body.textContent).toContain("settings.json");
  fireEvent.change(screen.getByLabelText("Ferramenta"), { target: { value: "codex" } });
  expect(document.body.textContent).toContain("hooks.json");
  expect(document.body.textContent).toContain("CODEX_HOME");
  expect(calls.map((c) => c.cmd)).toEqual(["agents_list"]);
});

test("a second account of the same tool goes in with its folder", async () => {
  await open();
  await click("Adicionar conta");
  fireEvent.change(screen.getByLabelText("Nome da conta"), { target: { value: "trabalho" } });
  fireEvent.change(screen.getByLabelText("Pasta da conta"), { target: { value: "~/.claude-trabalho" } });
  view = { accounts: [account()], sessions: [] };
  await act(async () => void fireEvent.submit(screen.getByLabelText("Nome da conta").closest("form")!));
  expect(last("agents_add")).toEqual({ tool: "claude", draft: { name: "trabalho", folder: "~/.claude-trabalho", url: "", key: "" } });
  expect(screen.queryByLabelText("Nome da conta") === null).toBe(true);
  expect(document.body.textContent).toContain("1 conta ligada");
});

test("LiteLLM needs the address and the key, and a refusal keeps what was typed", async () => {
  await open();
  await click("Adicionar conta");
  fireEvent.change(screen.getByLabelText("Ferramenta"), { target: { value: "litellm" } });
  const url = screen.getByLabelText<HTMLInputElement>("Endereço do LiteLLM");
  fireEvent.change(url, { target: { value: "https://ia.exemplo.com" } });
  await act(async () => void fireEvent.submit(url.closest("form")!));
  expect(last("agents_add")).toBeUndefined();
  const key = screen.getByLabelText<HTMLInputElement>("Chave do LiteLLM");
  expect(key.type).toBe("password");
  fireEvent.change(key, { target: { value: "chave-ficticia" } });
  refuse = "o LiteLLM recusou a chave";
  await act(async () => void fireEvent.submit(url.closest("form")!));
  expect(screen.getByRole("alert").textContent).toContain("recusou a chave");
  expect(url.value).toBe("https://ia.exemplo.com");
});

test("an account without a number says why instead of looking empty", async () => {
  view = {
    accounts: [
      account({ own_status_line: true }),
      account({ id: "b", tool: "opencode", tool_name: "OpenCode" }),
      account({ id: "c", tool: "codex", tool_name: "Codex", error: "entre na conta com codex login nesta pasta" }),
    ],
    sessions: [],
  };
  await open();
  const text = document.body.textContent;
  expect(text).toContain("já tem uma statusline sua");
  expect(text).toContain("O OpenCode não informa");
  expect(text).toContain("codex login");
  expect(text).toContain("abra /hooks");
  expect(text).toContain("Nenhum agente trabalhando");
});

test("a word from the tool redraws the sessions, and the switch and the removal name the account", async () => {
  view = { accounts: [account({ tool: "codex", tool_name: "Codex", meters: [{ name: "", minutes: 300, used: 92, resets_at: 0, spent: null, budget: null }] })], sessions: [] };
  await open();
  expect(screen.getByLabelText("5 horas").getAttribute("aria-valuenow")).toBe("92");
  view = { ...view, sessions: [{ account: "a", project: "loja-web", state: "waiting", at: Date.now(), news: true }] };
  await act(async () => heard.get("canto://agents")!());
  expect(document.body.textContent).toContain("espera você");
  expect(document.body.textContent).not.toContain("abra /hooks");
  await act(async () => void fireEvent.click(screen.getByLabelText("Avisar na pílula: Codex trabalho")));
  expect(last("agents_show")).toEqual({ id: "a", on: false });
  await act(async () => void fireEvent.click(screen.getByLabelText("Remover a conta Codex trabalho")));
  expect(last("agents_remove")).toBeUndefined();
  await act(async () => void fireEvent.click(screen.getAllByText("remover").at(-1)!));
  expect(last("agents_remove")).toEqual({ id: "a" });
});
