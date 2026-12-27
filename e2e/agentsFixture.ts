import type { AgentAccount, AgentMeter, AgentsView } from "../src/lib/api";

/** Made-up accounts of every tool, around `now`. */
export function agentsAt(now: Date): AgentsView {
  const on = (day: number, h: number, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + day, h, m).getTime();
  const meter = (minutes: number, used: number, resets_at: number, over: Partial<AgentMeter> = {}): AgentMeter => ({ name: "", minutes, used, resets_at, spent: null, budget: null, ...over });
  const account = (id: string, tool: AgentAccount["tool"], tool_name: string, name: string, place: string, meters: AgentMeter[]): AgentAccount => ({ id, tool, tool_name, name, place, on: true, meters, error: "", own_status_line: false });
  return {
    accounts: [
      account("a1", "claude", "Claude Code", "pessoal", "~/.claude", [meter(300, 62, on(0, 14, 20)), meter(10_080, 38, on(3, 9))]),
      account("a2", "claude", "Claude Code", "trabalho", "~/.claude-trabalho", [meter(300, 21, on(0, 13, 5)), meter(10_080, 79, on(5, 18))]),
      account("a3", "codex", "Codex", "pessoal", "~/.codex", [meter(300, 44, on(0, 12, 40)), meter(10_080, 12, on(1, 8))]),
      account("a4", "litellm", "LiteLLM", "chave do time", "ia.example.com", [meter(0, 57, on(22, 0), { spent: 28.5, budget: 50 })]),
      account("a5", "antigravity", "Antigravity", "pessoal", "~/.gemini/config", [meter(300, 30, on(0, 15, 10), { name: "Gemini" })]),
      account("a6", "opencode", "OpenCode", "Go", "~/.config/opencode", []),
    ],
    sessions: [
      { account: "a2", project: "loja-web", state: "waiting", at: now.getTime() - 20_000, news: false },
      { account: "a3", project: "api-pedidos", state: "working", at: now.getTime() - 60_000, news: false },
      { account: "a6", project: "docs", state: "done", at: now.getTime() - 6 * 60_000, news: false },
    ],
  };
}

/** The first session (or the first two) asking for the person on the pill. */
export function asking(view: AgentsView, count = 1): AgentsView {
  return { ...view, sessions: view.sessions.map((s, i) => (i < count ? { ...s, state: "waiting", news: true } : s)) };
}
