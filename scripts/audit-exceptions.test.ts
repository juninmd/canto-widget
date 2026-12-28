import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const read = (path: string) => readFileSync(new URL(`../src-tauri/${path}`, import.meta.url), "utf8");

/** `cargo audit` ignores an advisory whatever the version, so while this one is ignored a downgrade would pass unseen. */
test("while RUSTSEC-2026-0724 is ignored, the lockfile only holds zbus releases that carry the fix", () => {
  if (!read(".cargo/audit.toml").includes("RUSTSEC-2026-0724")) return;
  const versions = [...read("Cargo.lock").matchAll(/name = "zbus"\nversion = "([^"]+)"/g)].map((m) => m[1]);
  expect(versions.length).toBeGreaterThan(0);
  const fixed = (v: string) => Bun.semver.satisfies(v, "^5.19.1 || >=6.9.0");
  expect(versions.filter((v) => !fixed(v))).toEqual([]);
});
