import type { BuiltIn } from "./soundPrefs";

/** `at`, `attack` and `len` in seconds; `to` is the pitch it slides to; `peak` is the loudness at full volume. */
export type Note = { at: number; hz: number; to?: number; peak: number; attack: number; len: number };

const beep = (at: number, hz: number): Note => ({ at, hz, peak: 0.25, attack: 0.02, len: 0.22 });
/** A struck bar: the note and a short, quiet overtone two octaves up. */
const bar = (at: number, hz: number): Note[] => [
  { at, hz, peak: 0.13, attack: 0.008, len: 0.55 },
  { at, hz: hz * 4, peak: 0.025, attack: 0.005, len: 0.12 },
];
/** A bell's overtones are not whole multiples, and the higher ones fade first. */
const bell = (at: number, hz: number, peak: number, len: number): Note[] => [
  { at, hz, peak, attack: 0.012, len },
  { at, hz: hz * 2.76, peak: peak * 0.28, attack: 0.008, len: len * 0.5 },
  { at, hz: hz * 5.4, peak: peak * 0.08, attack: 0.006, len: len * 0.22 },
];
const pluck = (at: number, hz: number): Note[] => [
  { at, hz, peak: 0.085, attack: 0.012, len: 1 },
  { at, hz: hz * 2, peak: 0.03, attack: 0.01, len: 0.5 },
];
const swell = (at: number, hz: number, peak: number): Note => ({ at, hz, peak, attack: 0.45, len: 1.9 });

/** Every built-in sound is synthesized: no audio file in the bundle, and nothing to license. */
export const RECIPES: Record<BuiltIn, Note[]> = {
  beep: [beep(0, 784), beep(0.28, 784), beep(0.56, 1046)],
  drop: [
    { at: 0, hz: 440, to: 880, peak: 0.16, attack: 0.012, len: 0.2 },
    { at: 0.17, hz: 587, to: 1175, peak: 0.1, attack: 0.012, len: 0.26 },
  ],
  bell: bell(0, 659.3, 0.1, 1.8),
  marimba: [...bar(0, 523.3), ...bar(0.14, 659.3), ...bar(0.28, 784)],
  harp: [392, 493.9, 587.3, 784].flatMap((hz, i) => pluck(i * 0.09, hz)),
  breeze: [swell(0, 261.6, 0.07), swell(0, 392, 0.055), swell(0.35, 523.3, 0.045), swell(0.35, 659.3, 0.03)],
  crystal: [...bell(0, 1046.5, 0.08, 1.1), ...bell(0.16, 1568, 0.05, 1.3)],
};

/** Exponential ramps can't start or end at zero. */
const SILENCE = 0.0001;

/** Draws a built-in sound on any context and says when it ends, in seconds. */
export function synth(ctx: BaseAudioContext, out: AudioNode, sound: BuiltIn): number {
  const start = ctx.currentTime;
  for (const note of RECIPES[sound]) {
    const t = start + note.at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(note.hz, t);
    if (note.to) osc.frequency.exponentialRampToValueAtTime(note.to, t + note.len);
    gain.gain.setValueAtTime(SILENCE, t);
    gain.gain.exponentialRampToValueAtTime(note.peak, t + note.attack);
    gain.gain.exponentialRampToValueAtTime(SILENCE, t + note.len);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + note.len + 0.02);
  }
  return start + Math.max(...RECIPES[sound].map((n) => n.at + n.len));
}
