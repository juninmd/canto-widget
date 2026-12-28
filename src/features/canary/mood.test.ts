import { expect, test } from "bun:test";
import type { StripCanary } from "../../lib/api";
import { fallKey, moodOf, newsOf } from "./mood";
import { COLORS, FRAME_H, FRAME_W, FRAMES, paths } from "./sprites";

const calm: StripCanary = { quiet: false, broken: [], passed: null, stalled: 0, stalled_hours: 48, down: 0 };
const broken = { repo: "acme/api", job: "build", url: "https://github.com/acme/api/runs/1", sha: "a1" };
const none = new Set<string>();

test("the most pressing news picks the mood, and focus time hushes them all", () => {
  const all = { ...calm, broken: [broken], down: 1, passed: "acme/web", stalled: 2 };
  expect(moodOf(all, false, none)).toBe("faint");
  expect(moodOf({ ...all, broken: [] }, false, none)).toBe("helmet");
  expect(moodOf({ ...all, broken: [], down: 0 }, false, none)).toBe("sing");
  expect(moodOf({ ...calm, stalled: 1 }, false, none)).toBe("peck");
  expect(moodOf(calm, false, none)).toBe("idle");
  expect(moodOf(all, true, none)).toBe("sleep");
  expect(newsOf(all, none).map((n) => n.mood)).toEqual(["faint", "helmet", "sing", "peck"]);
});

test("a break already looked at lets it get up, until another commit breaks", () => {
  const seen = new Set([fallKey(broken)]);
  expect(moodOf({ ...calm, broken: [{ ...broken, job: "lint" }] }, false, seen)).toBe("idle");
  expect(moodOf({ ...calm, broken: [{ ...broken, sha: "b2" }] }, false, seen)).toBe("faint");
});

test("what sets the mood is always the first news, so a short list never hides it", () => {
  const seen = new Set([fallKey(broken)]);
  const other = { ...broken, repo: "acme/web" };
  expect(newsOf({ ...calm, broken: [broken, other], down: 1 }, seen).map((n) => (n.mood === "faint" ? n.broken.repo : n.mood))).toEqual(["acme/web", "helmet", "acme/api"]);
  expect(moodOf({ ...calm, broken: [broken], down: 1 }, false, seen)).toBe("helmet");
});

test("every frame has the same size and only known colors", () => {
  for (const [mood, frames] of Object.entries(FRAMES)) {
    for (const rows of frames) {
      expect([mood, rows.length]).toEqual([mood, FRAME_H]);
      for (const row of rows) {
        expect([mood, row, row.length]).toEqual([mood, row, FRAME_W]);
        expect([...row].filter((c) => c !== "." && !COLORS[c])).toEqual([]);
      }
    }
  }
});

test("pixels in a row join into one run, and each frame starts where the last one ended", () => {
  const frame = ["yy.b", ...Array.from({ length: 11 }, () => "....")];
  expect(paths([frame, frame])).toEqual([
    { color: COLORS.y, d: "M0 0h2v1h-2zM16 0h2v1h-2z" },
    { color: COLORS.b, d: "M3 0h1v1h-1zM19 0h1v1h-1z" },
  ]);
});

test("the style sheet has a pose for every mood and moves only for who accepts motion", async () => {
  const css = await Bun.file(new URL("./canary.css", import.meta.url)).text();
  const [still, moving] = css.split("@media (prefers-reduced-motion: no-preference)");
  expect(still).not.toContain("animation");
  for (const mood of ["faint", "peck", "sleep"]) expect(still).toContain(`[data-mood="${mood}"]`);
  for (const mood of Object.keys(FRAMES)) expect(moving).toContain(`[data-mood="${mood}"]`);
});
