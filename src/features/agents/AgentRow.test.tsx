import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import type { HarnessView } from "../../lib/api";

mock.module("@tauri-apps/api/core", () => ({
  invoke: () => Promise.resolve(null),
}));

const { default: AgentRow } = await import("./AgentRow");

const view = (extra: Partial<HarnessView> = {}): HarnessView => ({
  id: "codex",
  name: "Codex CLI",
  repo: "acme/codex",
  site: "https://github.com/acme/codex",
  install_tool: "npm",
  install_command: "npm install -g codex",
  installed: true,
  path: null,
  release: { tag: "v0.163.0", name: "v0.163.0", published_at: "", url: "https://github.com/acme/codex/releases/tag/v0.163.0", notes: "" },
  error: null,
  ...extra,
});

afterEach(cleanup);

test("a release without a publish date shows its tag but no 'published' or 'now' text", () => {
  render(<AgentRow view={view()} onError={() => {}} />);
  expect(screen.getByText("v0.163.0")).toBeTruthy();
  expect(screen.queryByText(/publicada/)).toBe(null);
  expect(screen.queryByText("agora")).toBe(null);
});
