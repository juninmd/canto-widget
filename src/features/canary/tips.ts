import type { HelperPick, HelperRain, HelperView, NextTask } from "../../lib/api";
import { t } from "../../i18n";
import type { Mood } from "./sprites";

/** Something the bird offers, with the pose it takes for it. `key` changes when there is something new to say. */
export type Tip = { key: string } & (
  | { mood: "rain"; rain: HelperRain }
  | { mood: "pause"; since: number }
  | { mood: "party"; names: string[] }
  | { mood: "wave"; done: number; open: NextTask[] }
  | { mood: "letter"; pick: HelperPick; until: number | null }
);

/** When each tip was first said; `DISMISSED` once the person answered it. */
export type Told = Readonly<Record<string, number>>;
export const DISMISSED = -1;
/** A line takes the numbers' place for this long, once; after that the card still has it. */
export const LINE_MS = 10 * 60_000;

/** The most pressing first. The task suggestion speaks by itself once a day and is always on the card. */
export function tipsOf(v: HelperView, skip: ReadonlySet<string>, turn: number, now: number): Tip[] {
  const tips: Tip[] = [];
  if (v.rain && v.rain.start_ms > now) tips.push({ key: `rain:${v.rain.start_ms}`, mood: "rain", rain: v.rain });
  if (v.pause_since !== null) tips.push({ key: `pause:${v.pause_since}`, mood: "pause", since: v.pause_since });
  if (v.birthdays.length) tips.push({ key: `party:${v.day}`, mood: "party", names: v.birthdays });
  if (v.close) tips.push({ key: `wave:${v.day}`, mood: "wave", done: v.close.done, open: v.close.open.filter((o) => !skip.has(o.id)) });
  const picks = v.next.filter((p) => !skip.has(p.id));
  if (picks.length) tips.push({ key: `letter:${v.day}`, mood: "letter", pick: picks[turn % picks.length], until: v.free_until });
  return tips;
}

export const isFresh = (told: Told, key: string, now: number) => {
  const at = told[key];
  return at === undefined || (at !== DISMISSED && now >= at && now - at < LINE_MS);
};

/** Tips still open. A dismissed suggestion comes back when asked for, so only its line stays quiet. */
export const openTips = (tips: readonly Tip[], told: Told) => tips.filter((tip) => tip.mood === "letter" || told[tip.key] !== DISMISSED);

/** The rain and a birthday last until they pass; the others move the bird only while they are news. */
const LASTS: ReadonlySet<Mood> = new Set(["rain", "party"]);
export const poses = (tip: Tip, told: Told, now: number) => LASTS.has(tip.mood) || isFresh(told, tip.key, now);

/** Two days are enough: a key never comes back after its day. */
export const remember = (told: Told, key: string, at: number, now: number): Told =>
  Object.fromEntries([...Object.entries(told).filter(([k]) => recent(k, now)), [key, at]]);

/** Keys end in a timestamp or a local day. */
function recent(key: string, now: number): boolean {
  const tail = key.slice(key.indexOf(":") + 1);
  const at = /^\d+$/.test(tail) ? Number(tail) : Date.parse(tail);
  return Number.isFinite(at) && now - at < 2 * 86_400_000;
}

const hhmm = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
/** "1 h 40", the way people say it. */
export const stretch = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60}` : ""}`);

const people = (names: readonly string[]) => (names.length < 3 ? names.join(` ${t("strip.tip.and")} `) : t("strip.tip.more", { name: names[0], n: names.length - 1 }));

export type Said = { line: string; aside?: string; title: string; detail: string };

/** The phrase on the pill, and the title and the sentence of the card. */
export function sayTip(tip: Tip, now: number): Said {
  switch (tip.mood) {
    case "rain": {
      const { title, place, start_ms, from, to, chance } = tip.rain;
      return {
        line: t("strip.tip.rain", { from }),
        aside: `${title} · ${hhmm(start_ms)}`,
        title: t("strip.tip.rainTitle"),
        detail: t("strip.tip.rainDetail", { title, from, to, chance, start: hhmm(start_ms), place }),
      };
    }
    case "pause": {
      const time = stretch(Math.floor((now - tip.since) / 60_000));
      return { line: t("strip.tip.pause", { time }), title: t("strip.tip.pauseTitle"), detail: t("strip.tip.pauseDetail", { time }) };
    }
    case "party": {
      const text = t("strip.tip.party", { names: people(tip.names) });
      return { line: text, title: text, detail: tip.names.length > 2 ? tip.names.join(", ") : t("strip.tip.partyDetail") };
    }
    case "wave": {
      const n = tip.open.length;
      return {
        line: t("strip.tip.close", { n: tip.done }),
        aside: n ? t("strip.tip.closeOpen", { n }) : undefined,
        title: t("strip.tip.close", { n: tip.done }),
        detail: n ? t("strip.tip.closeDetail", { n, titles: tip.open.slice(0, 2).map((o) => o.title).join(", ") + (n > 2 ? "…" : "") }) : t("strip.tip.closeNone"),
      };
    }
    case "letter": {
      const { pick, until } = tip;
      const free = until === null ? t("strip.tip.freeDay") : t("strip.tip.freeUntil", { time: hhmm(until) });
      const facts = [pick.left_min !== null && t("strip.tip.takes", { min: pick.left_min }), pick.high && t("strip.tip.high"), pick.late && t("strip.tip.late")].filter(Boolean);
      return { line: t("strip.tip.next", { title: pick.title }), aside: until === null ? undefined : t("strip.tip.freeShort", { time: hhmm(until) }), title: pick.title, detail: [...facts, free].join(" · ") };
    }
  }
}
