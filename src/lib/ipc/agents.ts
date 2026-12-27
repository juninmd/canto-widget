import { invoke } from "@tauri-apps/api/core";

/** The latest release GitHub published for one agent harness; the notes come as markdown. */
export type HarnessRelease = { tag: string; name: string; published_at: string; url: string; notes: string };
/** One coding-agent CLI the "Agentes" tab knows: where it is installed here and when it last shipped. */
export type HarnessView = {
  id: string;
  name: string;
  repo: string;
  site: string;
  install_tool: string;
  install_command: string;
  installed: boolean;
  /** Full path of the executable, or null when the CLI is not on PATH. */
  path: string | null;
  release: HarnessRelease | null;
  error: string | null;
};

export type AgentTool = "claude" | "codex" | "opencode" | "litellm" | "antigravity";
/** One limit of a plan. `minutes` is the length of its window and `resets_at` its end in ms, 0 when the tool doesn't say. */
export type AgentMeter = {
  name: string;
  minutes: number;
  /** Used %, null for a budget without a ceiling. */
  used: number | null;
  resets_at: number;
  /** Dollars, for a budget. */
  spent: number | null;
  budget: number | null;
};
/** An account the person linked. `place` is its settings folder, or the server of a LiteLLM; the key stays in Rust. */
export type AgentAccount = {
  id: string;
  tool: AgentTool;
  tool_name: string;
  name: string;
  place: string;
  /** Shown on the pill, with its notices. */
  on: boolean;
  meters: AgentMeter[];
  error: string;
  /** Claude Code already had a status line of the person's own, which is where the usage would come from. */
  own_status_line: boolean;
};
/** A session a tool told about; `news` while the pill should grow to say it. */
export type AgentSession = { account: string; project: string; state: "working" | "waiting" | "done"; at: number; news: boolean };
export type AgentsView = { accounts: AgentAccount[]; sessions: AgentSession[] };
export type AgentDraft = { name: string; folder: string; url: string; key: string };

export const agentsApi = {
  /** Coding-agent CLIs: detection is local, the release feed comes from GitHub (30 min floor in Rust). */
  harnessList: (force = false) => invoke<HarnessView[]>("harness_list", { force }),
  agentsList: () => invoke<AgentsView>("agents_list"),
  /** Writes the lines that call Canto in the tool's own settings file, then keeps the account. */
  agentsAdd: (tool: AgentTool, draft: AgentDraft) => invoke<AgentsView>("agents_add", { tool, draft }),
  agentsShow: (id: string, on: boolean) => invoke<AgentsView>("agents_show", { id, on }),
  agentsRemove: (id: string) => invoke<AgentsView>("agents_remove", { id }),
  /** The notices on the pill were read. */
  agentsSeen: () => invoke<void>("agents_seen"),
};
