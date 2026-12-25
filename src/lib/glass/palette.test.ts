import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { chromaHue, oklch, parseHex, ratio, type Rgb } from "./color";
import { DEFAULT_SEED, FILL, glassAlpha, seedFrom, solidGlass, STATUS, surfaceAt, tokensFor, type Tone } from "./palette";

const TONES: Tone[] = ["dark", "light"];
const HUES = Array.from({ length: 24 }, (_, i) => i * 15 + 7.5);
const css = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");

test("the accent takes the dominant hue of the wallpaper", () => {
  const forest = oklch(0.6, 0.12, 150);
  const seed = seedFrom([forest, forest, forest, oklch(0.6, 0.12, 250)]);
  expect(Math.abs(seed.hue - 150)).toBeLessThanOrEqual(8);
  expect(Math.abs(chromaHue(parseHex(tokensFor(seed, "dark").accent)).hue - 150)).toBeLessThan(15);
});

test("red stays reserved for errors: a red wallpaper with some blue gives blue, an all-red one the default", () => {
  const red = oklch(0.55, 0.2, 25);
  expect(Math.abs(seedFrom([red, red, red, oklch(0.6, 0.1, 250)]).hue - 250)).toBeLessThanOrEqual(8);
  expect(seedFrom([red, red])).toEqual(DEFAULT_SEED);
});

test("a gray wallpaper gives a near neutral accent, and no pixels give the default", () => {
  expect(seedFrom([[128, 128, 128], [240, 240, 240]]).chroma).toBeLessThan(0.05);
  expect(seedFrom([])).toEqual(DEFAULT_SEED);
});

test("whatever the wallpaper, text reads 4.5:1 on the glass and on a block inside a block (WCAG 1.4.3)", () => {
  const walls: Rgb[][] = [[[255, 255, 255]], [[0, 0, 0]], [[0, 0, 0], [255, 255, 255]], [[255, 230, 0], [0, 20, 90]]];
  for (const tone of TONES)
    for (const hue of HUES) {
      const tokens = tokensFor({ hue, chroma: 0.12 }, tone);
      const texts = { ...tokens, ...STATUS[tone] } as Record<string, string>;
      for (const wall of walls) {
        const alpha = glassAlpha(wall, tokens, tone);
        expect(alpha, `${tone} ${hue}`).toBeLessThan(0.95);
        for (const point of wall)
          for (const blocks of [0, 1, 2])
            for (const k of ["fg", "muted", "faint", "accent-text", "danger", "ok", "warn"])
              expect(ratio(parseHex(texts[k]), surfaceAt(point, tokens, tone, alpha, blocks)), `${tone} ${hue} ${k} ${blocks}`).toBeGreaterThanOrEqual(4.5);
      }
    }
});

test("the bars that stick are opaque and text reads on them too", () => {
  const wall: Rgb[] = [[255, 230, 0], [0, 20, 90], [255, 255, 255]];
  for (const tone of TONES) {
    const tokens = tokensFor(seedFrom(wall), tone);
    const solid = solidGlass(wall, tokens, glassAlpha(wall, tokens, tone));
    expect(solid.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)).toBe(true);
    for (const k of ["fg", "muted", "faint", "accent-text"]) expect(ratio(parseHex(tokens[k]), solid), `${tone} ${k}`).toBeGreaterThanOrEqual(4.5);
  }
});

test("every hue keeps the button label readable and the accent visible on the panel", () => {
  for (const tone of TONES)
    for (const hue of HUES) {
      const t = tokensFor({ hue, chroma: 0.12 }, tone);
      expect(ratio(parseHex(t["on-accent"]), parseHex(t.accent)), `${tone} ${hue}`).toBeGreaterThanOrEqual(4.5);
      expect(ratio(parseHex(t.accent), parseHex(t.panel)), `${tone} ${hue}`).toBeGreaterThanOrEqual(3);
      expect(ratio(parseHex(t.line), parseHex(t.panel)), `${tone} ${hue}`).toBeGreaterThanOrEqual(3);
    }
});

test("styles.css ships the default palette, so the first paint and the contrast checks see the same colors", () => {
  const styles = css("styles.css");
  for (const [tone, selector] of [["dark", ':root[data-skin="glass"] {'], ["light", ':root[data-skin="glass"][data-tone="light"] {']] as const) {
    const block = styles.slice(styles.indexOf(selector)).split("}")[0];
    for (const [name, value] of Object.entries({ ...tokensFor(DEFAULT_SEED, tone), ...STATUS[tone] })) {
      expect(block, `${tone} ${name}`).toContain(`--color-${name}: ${value};`);
    }
    expect(css("skins.css")).toContain(`--canto-fill: rgb(255 255 255 / ${FILL[tone]});`);
  }
});
