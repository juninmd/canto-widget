import type { AgendaItem, Task, WeatherHour } from "../../lib/api";

/** A stretch of the local day, in minutes since midnight. */
export type Span = { start: number; end: number };
export type Range = { from: number; to: number };

/** The axis shows the working day; an event outside it stretches the axis instead of being cut. */
export const DEFAULT_AXIS: Range = { from: 8, to: 18 };
const DAY = 24 * 60;
/** A task with a time but no length still needs a visible mark. */
const TASK_MINUTES = 30;
export const RAIN_THRESHOLD = 50;

function minutesOfDay(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

/** One timed, attended meeting as a span clipped to its local day; all-day, declined and unreadable ones have none. */
export function meetingSpan(e: AgendaItem): Span | null {
  if (e.all_day || e.response === "declined") return null;
  const s = new Date(e.start);
  if (Number.isNaN(s.getTime())) return null;
  const end = new Date(e.end);
  const start = minutesOfDay(s);
  // A missing or backwards end becomes the same marker a timed task gets.
  const valid = !Number.isNaN(end.getTime()) && end > s;
  const stop = valid ? (end.toDateString() === s.toDateString() ? minutesOfDay(end) : DAY) : start + TASK_MINUTES;
  return { start, end: Math.min(Math.max(stop, start + 1), DAY) };
}

export function meetingSpans(items: AgendaItem[]): Span[] {
  return items.flatMap((e) => meetingSpan(e) ?? []).sort((a, b) => a.start - b.start);
}

/** "HH:MM" of a task's reminder as a span, or null for a task without a readable time. */
export function taskSpan(task: Pick<Task, "hora">): Span | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(task.hora ?? "");
  if (!m) return null;
  const start = Number(m[1]) * 60 + Number(m[2]);
  return start >= DAY ? null : { start, end: Math.min(start + TASK_MINUTES, DAY) };
}

/** Whole hours, 08-18 by default, stretched to hold every span and kept inside the day. */
export function axisRange(spans: Span[], base: Range = DEFAULT_AXIS): Range {
  let { from, to } = base;
  for (const s of spans) {
    from = Math.min(from, Math.floor(s.start / 60));
    to = Math.max(to, Math.ceil(s.end / 60));
  }
  return { from: Math.max(0, from), to: Math.min(24, to) };
}

/** Where a span sits on the axis, as percentages of its height; null when it falls wholly outside. */
export function place(span: Span, range: Range): { top: number; height: number } | null {
  const lo = range.from * 60;
  const hi = range.to * 60;
  const start = Math.max(span.start, lo);
  const end = Math.min(span.end, hi);
  if (end <= start) return null;
  return { top: ((start - lo) / (hi - lo)) * 100, height: ((end - start) / (hi - lo)) * 100 };
}

/** The "now" line: null before the axis begins or after it ends, since a line stuck on an edge would lie. */
export function nowPosition(now: Date, range: Range): number | null {
  const m = minutesOfDay(now);
  const lo = range.from * 60;
  const hi = range.to * 60;
  return m < lo || m > hi ? null : ((m - lo) / (hi - lo)) * 100;
}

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

/** Overlap in minutes between two spans: 0 when they only touch. */
export function overlap(a: Span, b: Span): number {
  return Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));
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

/** Side-by-side columns for spans that overlap, so two meetings at once are both readable instead of stacked. */
export function lanes(spans: Span[]): { lane: number; of: number }[] {
  const order = spans.map((_, i) => i).sort((a, b) => spans[a].start - spans[b].start || spans[a].end - spans[b].end);
  const lane = new Array<number>(spans.length).fill(0);
  const groups: number[][] = [];
  let reach = -1;
  for (const i of order) {
    if (spans[i].start >= reach || groups.length === 0) groups.push([]);
    const group = groups[groups.length - 1];
    const taken = new Set(group.filter((j) => spans[j].end > spans[i].start).map((j) => lane[j]));
    let l = 0;
    while (taken.has(l)) l++;
    lane[i] = l;
    group.push(i);
    reach = group.length === 1 ? spans[i].end : Math.max(reach, spans[i].end);
  }
  const of = new Array<number>(spans.length).fill(1);
  for (const g of groups) for (const i of g) of[i] = Math.max(...g.map((j) => lane[j])) + 1;
  return spans.map((_, i) => ({ lane: lane[i], of: of[i] }));
}
