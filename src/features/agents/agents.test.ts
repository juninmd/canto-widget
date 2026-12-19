import { expect, test } from "bun:test";
import type { HarnessView, McpCall } from "../../lib/api";
import {
  agentCounts,
  agentSource,
  filterAgents,
  installedCount,
  isSafeExternalUrl,
  maskEndpoint,
  notesPreview,
  recentCalls,
  releaseDate,
  releaseSummary,
  safeReleaseUrl,
  safeSiteUrl,
  sanitizeNotes,
} from "./agents";

const view = (id: string, extra: Partial<HarnessView> = {}): HarnessView => ({
  id,
  name: id,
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

const release = (tag: string, url = `https://github.com/acme/codex/releases/tag/${tag}`) => ({
  tag,
  name: tag,
  published_at: "2026-10-16T20:53:06Z",
  url,
  notes: "",
});

test("counts separate installed, missing and released agents", () => {
  const views = [view("a", { installed: true, release: release("v1") }), view("b", { release: release("v2") }), view("c")];
  expect(installedCount(views)).toBe(1);
  expect(agentCounts(views)).toEqual({ all: 3, installed: 1, missing: 2, release: 2 });
  expect(agentCounts([])).toEqual({ all: 0, installed: 0, missing: 0, release: 0 });
});

test("filters and folded search match name, repo, path and release tag", () => {
  const views = [
    view("claude", { name: "Claude Code", installed: true, path: "/opt/bin/claude", release: release("v2.1.0") }),
    view("codex", { name: "Codex CLI", repo: "openai/codex" }),
    view("aider", { name: "Aider", install_command: "pipx install aider-chat" }),
  ];
  expect(filterAgents(views, "", "installed").map((v) => v.id)).toEqual(["claude"]);
  expect(filterAgents(views, "", "missing").map((v) => v.id)).toEqual(["codex", "aider"]);
  expect(filterAgents(views, "", "release").map((v) => v.id)).toEqual(["claude"]);
  expect(filterAgents(views, "COD", "all").map((v) => v.id)).toEqual(["claude", "codex"]);
  expect(filterAgents(views, "pipx", "all").map((v) => v.id)).toEqual(["aider"]);
  expect(filterAgents(views, "v2.1", "all").map((v) => v.id)).toEqual(["claude"]);
  expect(filterAgents(views, "nada", "all")).toEqual([]);
});

test("release notes lose markup, links, HTML tags and controls, and the download section", () => {
  const notes = [
    "## What's Changed",
    "",
    "- **fix:** the `[parser](https://evil.example)` no longer <b>breaks</b>",
    "- ship <script>alert(1)</script> the new flag",
    "\u0000\u0007- line with control chars",
    "## ⬇️ Downloads",
    "| Linux | x86_64 |",
  ].join("\n");
  const clean = sanitizeNotes(notes);
  expect(clean).toContain("What's Changed");
  expect(clean).toContain("• fix: the parser no longer breaks");
  expect(clean).toContain("• ship alert(1) the new flag");
  expect(clean).not.toContain("<b>");
  expect(clean).not.toContain("evil.example");
  expect(clean).not.toContain("Downloads");
  expect(clean).not.toContain("\u0000");
  expect(releaseSummary(notes, 2).split("\n")).toEqual(["What's Changed", "• fix: the parser no longer breaks"]);
  expect(sanitizeNotes("")).toBe("");
});

test("notes preview keeps the first lines and marks when there is more", () => {
  expect(notesPreview("a\nb\nc", 2)).toEqual({ preview: "a\nb", truncated: true });
  expect(notesPreview("a\nb", 2)).toEqual({ preview: "a\nb", truncated: false });
  expect(notesPreview("", 2)).toEqual({ preview: "", truncated: false });
});

test("a broken or empty release date is left out", () => {
  expect(releaseDate("")).toBe("");
  expect(releaseDate("  ")).toBe("");
  expect(releaseDate("not a date")).toBe("");
  expect(releaseDate("2026-10-16T20:53:06Z")).toContain("2026");
});

test("only https/http links with a host and no credentials are safe", () => {
  expect(isSafeExternalUrl("https://github.com/acme/codex/releases/tag/v1")).toBe(true);
  expect(isSafeExternalUrl("http://127.0.0.1:47615/mcp")).toBe(true);
  for (const bad of [
    "javascript:alert(1)",
    "file:///etc/passwd",
    "https://user:pass@github.com/a",
    "https://github.com/a b",
    "https://github.com@evil.example/a",
    "https://",
    "",
  ]) {
    expect(isSafeExternalUrl(bad), bad).toBe(false);
  }
});

test("release links stay on github.com and unsafe URLs fall back to nothing", () => {
  expect(safeReleaseUrl(view("codex", { release: release("v1") }))).toBe("https://github.com/acme/codex/releases/tag/v1");
  expect(safeReleaseUrl(view("evil", { release: release("v1", "https://github.com@evil.example/x") }))).toBeNull();
  expect(safeReleaseUrl(view("evil", { release: release("v1", "javascript:alert(1)") }))).toBeNull();
  expect(safeReleaseUrl(view("evil", { release: release("v1", "http://github.com/a") }))).toBeNull();
  expect(safeReleaseUrl(view("none"))).toBeNull();
  expect(safeSiteUrl(view("antigravity", { repo: "", site: "https://antigravity.google" }))).toBe("https://antigravity.google");
  expect(safeSiteUrl(view("bad", { site: "javascript:alert(1)" }))).toBeNull();
});

test("the source line prefers the repository and falls back to the safe site host", () => {
  expect(agentSource(view("codex"))).toBe("acme/codex");
  expect(agentSource(view("antigravity", { repo: "", site: "https://antigravity.google/docs" }))).toBe("antigravity.google");
  expect(agentSource(view("bad", { repo: "", site: "javascript:alert(1)" }))).toBe("");
});

test("the MCP endpoint is masked: port and path stay out of the card", () => {
  const masked = maskEndpoint("http://127.0.0.1:47615/mcp");
  expect(masked).toBe("http://127.0.0.1:••••/••••");
  expect(masked).not.toContain("47615");
  expect(masked).not.toContain("/mcp");
  expect(maskEndpoint("http://127.0.0.1:47615")).toBe("http://127.0.0.1:••••");
  expect(maskEndpoint("not a url but secret")).toBe("not ••••");
  expect(maskEndpoint("")).toBe("");
});

test("recent calls cap to the latest entries in reverse chronological order", () => {
  const call = (at: number): McpCall => ({ at, agent: "Codex", tool: `t${at}`, outcome: "ok", write: false });
  const list = [call(1), call(2), call(3), call(4)];
  expect(recentCalls(list, 3).map((c) => c.at)).toEqual([4, 3, 2]);
  expect(recentCalls([], 3)).toEqual([]);
});
