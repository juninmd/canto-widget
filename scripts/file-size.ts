// Ratchet for the "~200 lines per file" rule (AGENTS.md): new files stay under it, listed ones may only shrink.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const LIMIT = 200;
export const ROOTS = ["src/", "src-tauri/src/", "scripts/", "e2e/"];
const CODE = /\.(tsx?|mjs|rs|py|ps1|sh)$/;
const SKIP = /(^|\/)(i18n|locales)\/|\.(test|e2e|media)\.tsx?$|_tests\.rs$/;

export const counted = (path: string) => ROOTS.some((r) => path.startsWith(r)) && CODE.test(path) && !SKIP.test(path);

export const lineCount = (text: string) => (text === "" ? 0 : text.split("\n").length - (text.endsWith("\n") ? 1 : 0));

export type Allow = Record<string, number>;

/** Every way the tree breaks the ratchet, as readable lines; empty means it holds. */
export function violations(sizes: Map<string, number>, allow: Allow, limit = LIMIT): string[] {
  const out: string[] = [];
  for (const [path, lines] of sizes) {
    const cap = allow[path];
    if (cap === undefined && lines > limit) out.push(`${path}: ${lines} lines, over ${limit} and not in the allow list`);
    if (cap !== undefined && lines > cap) out.push(`${path}: grew from ${cap} to ${lines} lines`);
  }
  for (const [path, cap] of Object.entries(allow)) {
    const lines = sizes.get(path);
    if (lines === undefined) out.push(`${path}: listed but gone; drop it from the allow list`);
    else if (lines <= limit) out.push(`${path}: now ${lines} lines; drop it from the allow list`);
    else if (lines < cap) out.push(`${path}: shrank to ${lines} lines; lower its entry from ${cap}`);
  }
  return out.sort();
}

/** Sizes of the versioned files the rule covers, read from `root` (a git checkout). */
export function measure(root: string): Map<string, number> {
  const files = execFileSync("git", ["ls-files", "-z", "--", ...ROOTS], { cwd: root, encoding: "utf8" })
    .split("\0")
    .filter((p) => p && counted(p));
  return new Map(files.map((p) => [p, lineCount(readFileSync(join(root, p), "utf8"))]));
}

/** Lowers each entry to today's size and drops the ones under the limit; it never adds a file or raises a cap. */
export function shrink(sizes: Map<string, number>, allow: Allow, limit = LIMIT): Allow {
  const kept = Object.entries(allow).flatMap(([path, cap]) => {
    const lines = sizes.get(path);
    return lines === undefined || lines <= limit ? [] : [[path, Math.min(cap, lines)] as const];
  });
  return Object.fromEntries(kept.sort(([a], [b]) => a.localeCompare(b)));
}

export const ALLOW_FILE = "scripts/file-size.allow.json";

// `bun scripts/file-size.ts` updates the allow list after a file got shorter.
if (import.meta.main) {
  const root = new URL("..", import.meta.url).pathname;
  const file = join(root, ALLOW_FILE);
  const next = shrink(measure(root), JSON.parse(readFileSync(file, "utf8")) as Allow);
  await Bun.write(file, `${JSON.stringify(next, null, 2)}\n`);
  console.log(`${Object.keys(next).length} files still over ${LIMIT} lines in ${ALLOW_FILE}`);
}
