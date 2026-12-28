import { expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { DEFAULT_SOUND, forget, parseSound, SOFT_SOUNDS, soundFor, type AlertSound } from "./soundPrefs";
import { RECIPES } from "./soundSynth";

const alert = (id: string, tag?: string) => ({ id, tag }) as AgendaItem;
const MEETING = alert("evt1");
const TASK = alert("task:1");
const MENTION = alert("mention:1");
const BROKEN = alert("pr:1", "ci");
const prefs = (patch: Partial<AlertSound>): AlertSound => ({ ...DEFAULT_SOUND, ...patch });

test("who never opened Settings keeps hearing the beep for every alert", () => {
  for (const e of [MEETING, TASK, MENTION, BROKEN]) expect(soundFor([e], parseSound(null))).toBe("beep");
});

test("each kind rings its own sound, an invite counts as a meeting, and the rest follow 'all'", () => {
  const p = prefs({ all: "drop", meeting: "bell", severe: "harp" });
  expect(soundFor([MEETING], p)).toBe("bell");
  expect(soundFor([alert("invite:1")], p)).toBe("bell");
  expect(soundFor([BROKEN], p)).toBe("harp");
  expect(soundFor([TASK], p)).toBe("drop");
  expect(soundFor([MENTION], p)).toBe("drop");
});

test("alerts that arrive together ring once, as the most pressing one that isn't silent", () => {
  const p = prefs({ all: "drop", meeting: "bell", severe: "harp" });
  expect(soundFor([MENTION, MEETING, BROKEN], p)).toBe("harp");
  expect(soundFor([MENTION, MEETING, BROKEN], { ...p, severe: "none" })).toBe("bell");
  expect(soundFor([MENTION, BROKEN], prefs({ all: "none" }))).toBe("none");
});

test("a bad value in storage never silences an alert", () => {
  expect(parseSound("{oops")).toEqual(DEFAULT_SOUND);
  expect(parseSound(JSON.stringify({ volume: 0, all: "gone", meeting: "own:../vault", task: 3, severe: "bell" }))).toEqual(prefs({ severe: "bell" }));
  expect(parseSound(JSON.stringify({ volume: 40, all: "own:19a2f" }))).toEqual(prefs({ volume: 40, all: "own:19a2f" }));
});

test("removing a file frees every slot that used it and touches no other", () => {
  expect(forget(prefs({ all: "own:a", meeting: "own:a", task: "own:b", severe: "none" }), "a")).toEqual(prefs({ all: "beep", meeting: "same", task: "own:b", severe: "none" }));
});

test("the soft sounds stay softer than the beep, and no attack is sharp enough to click", () => {
  const loudest = (notes: { peak: number }[]) => Math.max(...notes.map((n) => n.peak));
  for (const name of SOFT_SOUNDS) {
    expect(loudest(RECIPES[name])).toBeLessThan(loudest(RECIPES.beep));
    for (const n of RECIPES[name]) {
      expect(n.attack).toBeGreaterThanOrEqual(0.005);
      expect(n.len).toBeGreaterThan(n.attack);
    }
  }
});
