import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { Glob } from "bun";

const root = new URL("..", import.meta.url).pathname;

/**
 * Component tests and e2e mock the IPC, so a command the UI calls but Rust never registered passes all of them and
 * only fails in the installed app (`prefs_set_many` did: no preference reached the disk).
 */
test("every command the UI invokes is registered in Rust", () => {
  const lists = ["lib.rs", "pill_commands.rs"].map((file) => {
    const source = readFileSync(`${root}src-tauri/src/${file}`, "utf8");
    return /generate_handler!\[([\s\S]*?)\n\s*\]/.exec(source)?.[1] ?? "";
  });
  // `pill_commands.rs` takes every command with these prefixes: one left in the main list would never be reached.
  expect([...lists[0].matchAll(/::((?:strip|widgets?|alert_sound)_\w+)/g)].map((m) => m[1])).toEqual([]);
  const registered = new Set([...lists.join("\n").matchAll(/^\s*(?:\w+::)*(\w+),?\s*$/gm)].map((m) => m[1]));
  const invoked = new Set<string>();
  for (const file of new Glob("src/lib/ipc/*.ts").scanSync(root)) {
    if (file.endsWith(".test.ts")) continue;
    for (const m of readFileSync(root + file, "utf8").matchAll(/invoke(?:<[^(]*>)?\(\s*"(\w+)"/g)) invoked.add(m[1]);
  }
  expect(invoked.size).toBeGreaterThan(200);
  expect([...invoked].filter((name) => !registered.has(name))).toEqual([]);
});
