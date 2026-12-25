import { expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { GATING_CHECKS } from "./release-git";

function clippyCommands(workflow: string): string[] {
  const text = readFileSync(new URL(`../.github/workflows/${workflow}`, import.meta.url), "utf8");
  return text.split(/\r?\n/).filter((line) => line.includes("cargo clippy"));
}

// A red CI is fixed in the code. A bot once dropped -D warnings to get green, and the release queue then
// stalled on a commit whose lint could not be fixed anymore.
test.each(["ci.yml", "release-commit.yml"])("%s fails on any clippy warning", (workflow) => {
  const commands = clippyCommands(workflow);
  expect(commands.length).toBeGreaterThan(0);
  for (const command of commands) expect(command).toContain("-D warnings");
});

test.each(["ci.yml", "release-commit.yml"])("%s waives no lint", (workflow) => {
  for (const command of clippyCommands(workflow)) expect(command).not.toContain(" -A ");
});

// A resumed draft keeps the commit it was first made for. Plan may have folded that commit into a later cut,
// so the draft is pointed at the commit being built, or its publish would tag a commit the token cannot tag.
test("a resumed draft is retargeted to the commit being released", () => {
  const text = readFileSync(new URL("../.github/workflows/release-commit.yml", import.meta.url), "utf8");
  const edit = text.split(/\r?\n/).find((line) => line.includes("gh release edit") && line.includes("--notes-file"));
  expect(edit).toContain('--target "$RELEASE_SHA"');
});

function workflowText(workflow: string): string {
  return readFileSync(new URL(`../.github/workflows/${workflow}`, import.meta.url), "utf8");
}

// prepare and the installers run beside verify to shorten a release; this gate is what still keeps a red commit unpublished.
test("a release is published only after verify passed", () => {
  const needs = /\n  publicar:\s*\n\s*needs:\s*\[([^\]]*)\]/.exec(workflowText("release-commit.yml"))?.[1] ?? "";
  expect(needs.split(",").map((name) => name.trim())).toContain("verify");
});

// Two near-identical debug caches of 1.3 GB each pushed the release caches out of the repo's 10 GiB; keep one.
test("the CI rust job and the release verify share one debug cache key and env", () => {
  for (const workflow of ["ci.yml", "release-commit.yml"]) {
    const text = workflowText(workflow);
    expect(text).toMatch(/shared-key: debug\r?\n/);
    expect(text).toMatch(/CARGO_PROFILE_DEV_DEBUG: line-tables-only\r?\n/);
  }
});

// The budgets live in the ignored scale test; if the weekly run stops executing it, a slow drift goes unseen.
test("perf.yml runs the ignored scale harness in release mode on a schedule", () => {
  const text = readFileSync(new URL("../.github/workflows/perf.yml", import.meta.url), "utf8");
  expect(text).toContain("schedule:");
  expect(text).toMatch(/cargo test --release[^\n]*--test scale -- --ignored/);
});

// Guards catch drift before a workflow reaches main: every workflow keeps explicit permissions,
// timeouts on runner jobs, concurrency on PR triggers and pinned third-party actions.
test("every workflow follows the base-actions hygiene rules", () => {
  const dir = new URL("../.github/workflows/", import.meta.url);
  for (const name of readdirSync(dir).filter((file) => file.endsWith(".yml"))) {
    const text = readFileSync(new URL(name, dir), "utf8");
    expect(text, name).toMatch(/^permissions:/m);
    expect(text.split("runs-on:").length - 1, name).toBeLessThanOrEqual(text.split("timeout-minutes:").length - 1);
    if (/^\s+pull_request:/m.test(text)) expect(text, name).toMatch(/^\s*concurrency:/m);
    for (const [, ref] of text.matchAll(/uses:\s*([^\s#]+)/g)) {
      if (ref.startsWith("./")) continue;
      if (ref.startsWith("juninmd/base-actions/")) {
        expect(ref, name).toMatch(/@main$/);
        continue;
      }
      expect(ref, name).toMatch(/@[0-9a-f]{40}$/);
    }
  }
});

test("the four baseline guardrails call juninmd/base-actions@main", () => {
  const dir = new URL("../.github/workflows/", import.meta.url);
  const all = readdirSync(dir)
    .filter((file) => file.endsWith(".yml"))
    .map((file) => readFileSync(new URL(file, dir), "utf8"))
    .join("\n");
  for (const reusable of ["validate", "security-scan", "sast", "comments-scan"]) {
    expect(all).toContain(`juninmd/base-actions/.github/workflows/reusable-${reusable}.yml@main`);
  }
  const comments = readFileSync(new URL("comments-scan.yml", dir), "utf8");
  for (const event of ["issue_comment", "issues", "pull_request_review", "pull_request_review_comment"]) {
    expect(comments).toContain(`${event}:`);
  }
  expect(comments).toContain("pull-requests: read");
  expect(comments).toContain("issues: read");
});

// Without the push trigger nothing ever tags main, and the installed apps silently stop seeing new versions.
test("release.yml runs on every push to main and retries on a schedule", () => {
  const triggers = /\non:\n([\s\S]*?)\n\S/.exec(workflowText("release.yml"))?.[1] ?? "";
  expect(triggers).toMatch(/push:\s*\n\s+branches: \[main\]/);
  expect(triggers).toContain("schedule:");
});

// A renamed CI job would make a red commit look green to the planner, and it would then block every later release.
test("every gating check is a job of ci.yml", () => {
  const jobs = [...workflowText("ci.yml").matchAll(/^  ([\w-]+):\r?\n    runs-on:/gm)].map((match) => match[1]);
  for (const check of GATING_CHECKS) expect(jobs).toContain(check);
});

// One installer without a runner blocks the whole release, and the shared Apple Silicon pool can stay full for hours.
test("the macOS installers do not wait for an Apple Silicon runner", () => {
  const platforms = [...workflowText("release-commit.yml").matchAll(/- platform: (macos\S*)/g)].map((match) => match[1]);
  expect(platforms).toHaveLength(2);
  for (const platform of platforms) expect(platform).toEndWith("-intel");
});
