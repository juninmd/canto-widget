import { chromaHue, hex, luminance, oklch, over, parseHex, ratio, type Rgb } from "./color";

export type Tone = "dark" | "light";
export type Seed = { hue: number; chroma: number };

/** The blue Glass always had: used until a wallpaper is read, and when there is none. */
export const DEFAULT_SEED: Seed = { hue: 250, chroma: 0.12 };
/** A gray wallpaper keeps a hint of color, or the active tab and the plain text would look the same. */
const GRAY_SEED: Seed = { hue: 250, chroma: 0.03 };
const BINS = 24;
const STEP = 360 / BINS;

/** Red means "something is wrong" in the widget, so a red wallpaper never becomes the accent. */
const reserved = (hue: number) => hue < 45;

/** The hue with the most color in it, over a blurred wallpaper. */
export function seedFrom(pixels: readonly Rgb[]): Seed {
  const bins = Array<number>(BINS).fill(0);
  let total = 0;
  for (const p of pixels) {
    const { chroma, hue } = chromaHue(p);
    total += chroma;
    if (chroma > 0.02) bins[Math.floor(hue / STEP) % BINS] += chroma;
  }
  if (pixels.length === 0) return DEFAULT_SEED;
  if (total / pixels.length < 0.012) return GRAY_SEED;
  let best = -1;
  bins.forEach((v, i) => {
    if (v > 0 && !reserved(i * STEP) && (best < 0 || v > bins[best])) best = i;
  });
  return best < 0 ? DEFAULT_SEED : { hue: (best + 0.5) * STEP, chroma: DEFAULT_SEED.chroma };
}

/** The colors that follow the wallpaper, by token name; states and categories stay fixed in `styles.css`. */
export function tokensFor({ hue, chroma }: Seed, tone: Tone): Record<string, string> {
  const c = (light: number, amount: number) => hex(oklch(light, amount, hue));
  return tone === "dark"
    ? {
        ink: c(0.16, 0.03), panel: c(0.2, 0.035), edge: c(0.33, 0.03), line: c(0.6, 0.045),
        fg: "#ffffff", muted: c(0.91, 0.015), faint: c(0.87, 0.018),
        accent: c(0.78, chroma), "accent-text": c(0.89, chroma * 0.65), "on-accent": c(0.2, 0.04), scrim: c(0.1, 0.015),
      }
    : {
        ink: c(0.945, 0.01), panel: c(0.975, 0.008), edge: c(0.86, 0.015), line: c(0.56, 0.03),
        fg: c(0.2, 0.02), muted: c(0.34, 0.025), faint: c(0.39, 0.025),
        accent: c(0.45, chroma), "accent-text": c(0.38, chroma), "on-accent": "#ffffff", scrim: c(0.17, 0.02),
      };
}

/** Status text sits on the glass too; the same values as in `styles.css` (a test compares them). */
export const STATUS: Record<Tone, Record<"danger" | "ok" | "warn", string>> = {
  dark: { danger: "#ffc2bd", ok: "#8df0b1", warn: "#ffdf85" },
  light: { danger: "#a1122f", ok: "#0c5c2b", warn: "#7a3606" },
};

/** The white layer each block adds over the glass, as in `skins.css`. */
export const FILL: Record<Tone, number> = { dark: 0.07, light: 0.5 };
const WHITE: Rgb = [255, 255, 255];
const BASE_ALPHA = 0.72;

/** What is behind the text in a block inside a block, at this opacity and over this point of the wallpaper. */
export function surfaceAt(point: Rgb, tokens: Record<string, string>, tone: Tone, alpha: number, blocks: number): Rgb {
  let under = over(parseHex(tokens.panel), point, alpha);
  for (let i = 0; i < blocks; i++) under = over(WHITE, under, FILL[tone]);
  return under;
}

/** The clearest glass on which every text color still reads 4.5:1 at the worst point of this wallpaper. */
export function glassAlpha(pixels: readonly Rgb[], tokens: Record<string, string>, tone: Tone): number {
  const texts = [tokens.fg, tokens.muted, tokens.faint, tokens["accent-text"], ...Object.values(STATUS[tone])].map(parseHex);
  const sorted = [...pixels].sort((a, b) => luminance(a) - luminance(b));
  const ends = sorted.length ? [sorted[0], sorted[sorted.length - 1]] : [];
  const reads = (alpha: number) =>
    ends.every((point) => [0, 2].every((blocks) => texts.every((t) => ratio(t, surfaceAt(point, tokens, tone, alpha, blocks)) >= 4.5)));
  for (let alpha = BASE_ALPHA; alpha < 1; alpha += 0.01) if (reads(alpha)) return Math.round(alpha * 100) / 100;
  return 1;
}

/** The glass as one opaque color, for the bars that stick while text scrolls under them. */
export function solidGlass(pixels: readonly Rgb[], tokens: Record<string, string>, alpha: number): Rgb {
  const mean = [0, 1, 2].map((i) => pixels.reduce((sum, p) => sum + p[i], 0) / Math.max(1, pixels.length)) as unknown as Rgb;
  return over(parseHex(tokens.panel), mean, alpha).map(Math.round) as unknown as Rgb;
}
