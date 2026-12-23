import type { AgendaItem, WeatherHour } from "../../lib/api";

/** A stretch of the local day, in minutes since midnight. */
export type Span = { start: number; end: number };

/** A meeting with no usable end still lasts this long. */
const FALLBACK_MINUTES = 30;
export const RAIN_THRESHOLD = 50;

export type RainRun = Span & { peak: number };

/** Runs of hours of `day` ("YYYY-MM-DD") with at least `threshold` percent chance of rain; `at` is already city-local. */
export function rainRuns(hours: WeatherHour[], day: string, threshold = RAIN_THRESHOLD): RainRun[] {
  const runs: RainRun[] = [];
  for (const h of hours) {
    const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):/.exec(h.at);
    if (!m || m[1] !== day || h.rain < threshold) continue;
    const start = Number(m[2]) * 60;
    const last = runs[runs.length - 1];
    if (last && last.end === start) {
      last.end = start + 60;
      last.peak = Math.max(last.peak, h.rain);
    } else runs.push({ start, end: start + 60, peak: h.rain });
  }
  return runs;
}

/** Zero-padded "HH:MM" of a minute count. */
export function clock(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export type Greeting = "morning" | "afternoon" | "evening";
export function greetingFor(now: Date): Greeting {
  const h = now.getHours();
  return h < 12 ? "morning" : h < 18 ? "afternoon" : "evening";
}

/** Invites the user has not answered, among a day's events. */
export function pendingInvites(items: AgendaItem[]): AgendaItem[] {
  return items.filter((e) => e.response === "needsAction");
}


export type NowNext = {
  /** The meeting under way, with the minutes it still has. */
  current: { item: AgendaItem; left: number } | null;
  /** The first meeting that starts after now, with the minutes until it does. */
  next: { item: AgendaItem; in: number } | null;
  /** Meetings still to start after `next`. */
  later: number;
};

/** The two meetings the Home shows (the one under way and the next), instead of the whole day the Agenda already draws. */
export function nowNext(items: AgendaItem[], now: Date): NowNext {
  const at = now.getTime();
  const timed = items
    .filter((e) => !e.all_day && e.response !== "declined")
    .map((item) => {
      const start = new Date(item.start).getTime();
      const end = new Date(item.end).getTime();
      return { item, start, end: Number.isNaN(end) || end <= start ? start + FALLBACK_MINUTES * 60_000 : end };
    })
    .filter((e) => !Number.isNaN(e.start))
    .sort((a, b) => a.start - b.start);
  const cur = timed.find((e) => e.start <= at && at < e.end);
  const upcoming = timed.filter((e) => e.start > at);
  const mins = (ms: number) => Math.max(1, Math.ceil(ms / 60_000));
  return {
    current: cur ? { item: cur.item, left: mins(cur.end - at) } : null,
    next: upcoming[0] ? { item: upcoming[0].item, in: mins(upcoming[0].start - at) } : null,
    later: Math.max(0, upcoming.length - 1),
  };
}
