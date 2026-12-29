import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("./micro.css", import.meta.url), "utf8").replace(/\/\*[^]*?\*\//g, "");
const [still, rest] = css.split("@media (prefers-reduced-motion: no-preference) {");
const [moving, ...frames] = rest.split("\n@keyframes ");

test("nothing moves for someone who asked for less motion (WCAG 2.3.3)", () => {
  expect(/animation|transition/.test(still)).toBe(false);
  expect(moving.trimEnd().endsWith("}")).toBe(true);
});

test("every micro animation ends: an idle window spends nothing on them", () => {
  expect(moving).not.toContain("infinite");
});

test("keyframes only touch what the compositor moves", () => {
  const touched = new Set(frames.join("\n").match(/^\s*(?:[\d%, ]+\{ )?([a-z-]+)(?=:)/gm)?.map((m) => m.replace(/.*[\s{]/, "")));
  // The check mark is a 14 px path: its dash is the one paint allowed.
  expect([...touched].sort()).toEqual(["opacity", "scale", "stroke-dashoffset", "transform"]);
});
