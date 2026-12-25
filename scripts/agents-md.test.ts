import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const guide = readFileSync("AGENTS.md", "utf8");
const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
const tracked = execFileSync("git", ["ls-files"], { encoding: "utf8" }).split("\n").filter(Boolean);
const paths = new Set(tracked.flatMap((f) => f.split("/").map((_, i, parts) => parts.slice(0, i + 1).join("/"))));

/** Named in the guide on purpose, and not in the repository: files the app writes, secrets, build output, patterns. */
const NOT_TRACKED = /[<>]|:\/\/|^@|^juninmd\/|\.\.\.|^x[_/]|google-oauth|client_secret|^(vault|janela|biometria|drive|autostart)\.json$|\/target\//;

/** `docs/x.md`, `release.yml` or `*_alert.rs`: a path, or the end of one, as the guide writes them. */
function exists(named: string): boolean {
  const pattern = named.replace(/\/$/, "").split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("[^/]*");
  const re = new RegExp(`(^|/)${pattern}$`);
  return [...paths].some((p) => re.test(p));
}

test("every file and folder AGENTS.md sends an agent to exists", () => {
  const named = [...guide.matchAll(/`([^`\s]+)`/g)].map((m) => m[1]);
  const files = named.filter((n) => (n.includes("/") || /\.(rs|tsx?|json|css|yml|md)$/.test(n)) && !NOT_TRACKED.test(n));
  expect(files.length).toBeGreaterThan(40);
  expect(files.filter((f) => !exists(f))).toEqual([]);
});

test("every bun script AGENTS.md tells an agent to run exists", () => {
  const scripts = [...guide.matchAll(/bun run ([\w:-]+)/g)].map((m) => m[1]);
  expect(scripts.filter((s) => !(s in pkg.scripts))).toEqual([]);
});

test("AGENTS.md stays short: every agent session pays for each line", () => {
  expect(guide.split("\n").length).toBeLessThanOrEqual(200);
});
