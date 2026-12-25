import { DEFAULT_SEED, tokensFor, type Seed, type Tone } from "./palette";

/** The last wallpaper's color, so every window opens already in it. */
export const SEED_KEY = "canto.glassSeed";

export function loadSeed(): Seed {
  try {
    const { hue, chroma } = JSON.parse(localStorage.getItem(SEED_KEY) ?? "null") as Seed;
    if (hue >= 0 && hue < 360 && chroma >= 0 && chroma <= 0.2) return { hue, chroma };
  } catch {
    // Nothing saved, blocked storage or a broken value: the default blue.
  }
  return DEFAULT_SEED;
}

export function saveSeed(seed: Seed): void {
  try {
    localStorage.setItem(SEED_KEY, JSON.stringify(seed));
  } catch {
    // Not remembered: the next start begins in the default blue and changes once the wallpaper is read.
  }
}

/** `null` leaves the root to the skin's own colors. */
export function paintSeed(tone: Tone | null, seed: Seed = loadSeed()): void {
  const { style, dataset } = document.documentElement;
  if (tone) dataset.tone = tone;
  else delete dataset.tone;
  for (const [name, value] of Object.entries(tokensFor(seed, tone ?? "dark"))) {
    if (tone) style.setProperty(`--color-${name}`, value);
    else style.removeProperty(`--color-${name}`);
  }
}

/** Another window read a new wallpaper: same side of the skin, new color. */
export function repaintSeed(): void {
  const tone = document.documentElement.dataset.tone as Tone | undefined;
  if (tone) paintSeed(tone);
}
