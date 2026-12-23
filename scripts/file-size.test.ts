import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ALLOW_FILE, type Allow, counted, LIMIT, lineCount, measure, shrink, violations } from "./file-size";

const root = new URL("..", import.meta.url).pathname;
const allow = JSON.parse(readFileSync(join(root, ALLOW_FILE), "utf8")) as Allow;
const lines = (n: number) => "x\n".repeat(n);

test("no file grows past 200 lines unless the allow list holds it, and listed files only shrink", () => {
  // Fix: split the file, or after shortening one run `bun scripts/file-size.ts` to lower its entry.
  expect(violations(measure(root), allow)).toEqual([]);
});

test("the allow list is sorted, so a new entry shows up plainly in review", () => {
  const keys = Object.keys(allow);
  expect(keys).toEqual([...keys].sort((a, b) => a.localeCompare(b)));
});

test("a new 201-line file in a checkout fails the ratchet, and 200 lines pass", () => {
  const dir = mkdtempSync(join(tmpdir(), "canto-file-size-"));
  try {
    execFileSync("git", ["init", "-q"], { cwd: dir });
    execFileSync("mkdir", ["-p", "src/lib", "src/i18n/pt-BR"], { cwd: dir });
    writeFileSync(join(dir, "src/lib/ok.ts"), lines(LIMIT));
    writeFileSync(join(dir, "src/lib/big.ts"), lines(LIMIT + 1));
    writeFileSync(join(dir, "src/lib/big.test.ts"), lines(500));
    writeFileSync(join(dir, "src/i18n/pt-BR/messages.ts"), lines(500));
    execFileSync("git", ["add", "."], { cwd: dir });
    expect(violations(measure(dir), {})).toEqual(["src/lib/big.ts: 201 lines, over 200 and not in the allow list"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("a listed file may not grow, and one that shrank asks for a lower entry", () => {
  const sizes = new Map([
    ["src/a.ts", 260],
    ["src/b.ts", 240],
    ["src/c.ts", 150],
  ]);
  expect(violations(sizes, { "src/a.ts": 250, "src/b.ts": 300, "src/c.ts": 210, "src/gone.ts": 400 })).toEqual([
    "src/a.ts: grew from 250 to 260 lines",
    "src/b.ts: shrank to 240 lines; lower its entry from 300",
    "src/c.ts: now 150 lines; drop it from the allow list",
    "src/gone.ts: listed but gone; drop it from the allow list",
  ]);
});

test("updating the list only lowers caps and drops entries, never adds or raises", () => {
  const sizes = new Map([
    ["src/a.ts", 260],
    ["src/b.ts", 240],
    ["src/c.ts", 150],
    ["src/new.ts", 900],
  ]);
  expect(shrink(sizes, { "src/b.ts": 300, "src/a.ts": 250, "src/c.ts": 210 })).toEqual({
    "src/a.ts": 250,
    "src/b.ts": 240,
  });
});

test("only versioned code outside tests, translations and styles counts", () => {
  expect(["src/App.tsx", "src-tauri/src/lib.rs", "scripts/release.ts", "e2e/helpers.ts"].every(counted)).toBe(true);
  const skipped = [
    "src/App.test.tsx",
    "e2e/tabs.e2e.ts",
    "scripts/media/home.media.ts",
    "src-tauri/src/vault_tests.rs",
    "src/i18n/en/forge.ts",
    "src-tauri/src/locales/en.rs",
    "src/styles/app.css",
    "docs/guide.ts",
  ];
  expect(skipped.filter(counted)).toEqual([]);
});

test("line counts match wc -l, with or without a final newline", () => {
  expect([lineCount(""), lineCount("a"), lineCount("a\n"), lineCount("a\nb"), lineCount("a\nb\n")]).toEqual([0, 1, 1, 2, 2]);
});
