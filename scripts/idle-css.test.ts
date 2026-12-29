import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const FILES = ["src/motion.css", "src/micro.css", "src/surface.css", "src/features/weather/weather.css"];
/** Rare and short-lived: only while a severe weather alert is on screen. */
const ALLOWED = new Set(["wx-alert", "wx-alarm", "wx-glow-ring"]);

// An endless box-shadow repaints every frame: the now-marker of the Agenda alone took 20% of a slow CPU.
test("what moves forever never animates a box-shadow", () => {
  const css = FILES.map((f) => readFileSync(join(root, f), "utf8")).join("\n");
  const endless = new Set([...css.matchAll(/animation:\s*([\w-]+)[^;]*\binfinite\b/g)].map((m) => m[1]));
  expect(endless.size).toBeGreaterThan(5);
  const heavy = [...css.matchAll(/@keyframes ([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*)/g)].filter(([, name, body]) => endless.has(name) && /box-shadow/.test(body)).map((m) => m[1]);
  expect(heavy.filter((name) => !ALLOWED.has(name))).toEqual([]);
});
