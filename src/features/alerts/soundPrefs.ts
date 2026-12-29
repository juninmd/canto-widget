import type { AgendaItem } from "../../lib/api";
import { sharedChoice } from "../../lib/sharedChoice";
import { kindOf, toneOf } from "./alerts";

export const SOFT_SOUNDS = ["drop", "bell", "marimba", "harp", "breeze", "crystal"] as const;
export type BuiltIn = "beep" | (typeof SOFT_SOUNDS)[number];
/** `own:<id>` is a file the person added. */
export type Sound = "none" | BuiltIn | `own:${string}`;
/** "all" rings whatever the other slots leave as "same". */
export const SOUND_SLOTS = ["all", "meeting", "task", "severe"] as const;
export type SoundSlot = (typeof SOUND_SLOTS)[number];
export type AlertSound = { volume: number; all: Sound } & Record<Exclude<SoundSlot, "all">, Sound | "same">;

export const VOLUME = { min: 10, max: 100, step: 10 } as const;
export const DEFAULT_SOUND: AlertSound = { volume: 100, all: "beep", meeting: "same", task: "same", severe: "same" };

const isSound = (v: unknown): v is Sound =>
  v === "none" || v === "beep" || (SOFT_SOUNDS as readonly unknown[]).includes(v) || (typeof v === "string" && /^own:[0-9a-z]+$/.test(v));

/** Anything unknown in storage falls back to the default, so a bad value never silences an alert. */
export function parseSound(raw: string | null): AlertSound {
  try {
    const v = JSON.parse(raw ?? "{}") as Partial<Record<keyof AlertSound, unknown>>;
    const slot = (key: Exclude<SoundSlot, "all">) => (isSound(v[key]) ? v[key] : "same");
    const volume = typeof v.volume === "number" && v.volume >= VOLUME.min && v.volume <= VOLUME.max ? v.volume : DEFAULT_SOUND.volume;
    return { volume, all: isSound(v.all) ? v.all : DEFAULT_SOUND.all, meeting: slot("meeting"), task: slot("task"), severe: slot("severe") };
  } catch {
    return DEFAULT_SOUND;
  }
}

export const { load: loadSound, save: saveSound, useChoice: useAlertSound } = sharedChoice<AlertSound>("canto.alerts.sound", "canto://alert-sound", parseSound);

function slotOf(e: AgendaItem): SoundSlot {
  if (toneOf(e) === "danger") return "severe";
  const kind = kindOf(e);
  if (kind === "meeting" || kind === "invite") return "meeting";
  return kind === "task" ? "task" : "all";
}

const FIRST: readonly SoundSlot[] = ["severe", "meeting", "task", "all"];

/** Alerts that arrive together ring once: the most pressing one that isn't silent picks the sound. */
export function soundFor(events: AgendaItem[], prefs: AlertSound): Sound {
  const slots = new Set(events.map(slotOf));
  const sounds = FIRST.filter((slot) => slots.has(slot)).map((slot) => (prefs[slot] === "same" ? prefs.all : (prefs[slot] as Sound)));
  return sounds.find((sound) => sound !== "none") ?? "none";
}

/** A removed file leaves every slot that used it: "all" goes back to the default, the others follow it. */
export function forget(prefs: AlertSound, id: string): AlertSound {
  const gone: Sound = `own:${id}`;
  const slot = (key: Exclude<SoundSlot, "all">) => (prefs[key] === gone ? "same" : prefs[key]);
  return { ...prefs, all: prefs.all === gone ? DEFAULT_SOUND.all : prefs.all, meeting: slot("meeting"), task: slot("task"), severe: slot("severe") };
}
