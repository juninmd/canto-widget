import { LOCALE, t } from "../../i18n";
import type { AgendaItem, DayTasks } from "../../lib/api";
import { localDayOf } from "../tasks/period";

const pad = (n: number) => String(n).padStart(2, "0");

export function isoDay(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDay(day: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(day: string, delta: number): string {
  const d = parseDay(day);
  d.setDate(d.getDate() + delta);
  return isoDay(d);
}

/** Monday of the week containing `day`. */
export function mondayOf(day: string): string {
  const d = parseDay(day);
  return addDays(day, -((d.getDay() + 6) % 7));
}

/** Which slot (0 = Monday ... 6 = Sunday) a day takes in its week. */
export function offsetInWeek(day: string): number {
  return (parseDay(day).getDay() + 6) % 7;
}

export function weekDays(weekStart: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** Local day bounds for the week: `toMs` is the next Monday's midnight, exclusive. */
export function weekBounds(weekStart: string) {
  const start = parseDay(weekStart);
  const end = parseDay(addDays(weekStart, 7));
  return { fromDay: weekStart, toDay: addDays(weekStart, 6), fromMs: start.getTime(), toMs: end.getTime() };
}

export type DayStat = { total: number; open: number; done: number };

export function dayStats(days: readonly string[], groups: readonly DayTasks[] | null): Record<string, DayStat> {
  const byDay = new Map((groups ?? []).map((group) => [group.day, group.tasks]));
  return Object.fromEntries(
    days.map((day) => {
      const tasks = byDay.get(day) ?? [];
      const done = tasks.filter((task) => task.done).length;
      return [day, { total: tasks.length, done, open: tasks.length - done }];
    }),
  );
}

/** Day of an agenda start in local time: all-day dates stay as written, timed ones use the local day. */
export function dayOfEvent(item: AgendaItem): string {
  return localDayOf(item.start);
}

const MAX_EVENT_DAYS = 62;

/**
 * Every local day an event covers. All-day ends are exclusive dates (a vacation from the 22nd to the
 * 26th ends on "2026-12-27"); a timed event that ends exactly at midnight does not spill into the next day.
 */
export function daysOfEvent(item: AgendaItem): string[] {
  const first = dayOfEvent(item);
  let last = first;
  if (item.all_day && /^\d{4}-\d{2}-\d{2}$/.test(item.end) && item.end > first) last = addDays(item.end, -1);
  else if (!item.all_day) {
    const endMs = Date.parse(item.end);
    if (endMs > Date.parse(item.start)) last = isoDay(new Date(endMs - 1));
  }
  const days = [first];
  while (days[days.length - 1] < last && days.length < MAX_EVENT_DAYS) days.push(addDays(days[days.length - 1], 1));
  return days;
}

/** Time shown for an event on `day`: its start on the first day, "dia inteiro" in the middle of a span, "até 18:00" on the last. */
export function eventTimeOn(item: AgendaItem, day: string): string | null {
  if (item.all_day || dayOfEvent(item) >= day) return null;
  const days = daysOfEvent(item);
  if (days[days.length - 1] > day) return t("agenda.allDay");
  return t("planner.until", { time: new Date(item.end).toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" }) });
}

export function eventsByDay(items: readonly AgendaItem[]): Record<string, AgendaItem[]> {
  const out: Record<string, AgendaItem[]> = {};
  for (const item of items) for (const day of daysOfEvent(item)) (out[day] ??= []).push(item);
  for (const day of Object.keys(out)) out[day] = sortEvents(out[day]);
  return out;
}

export function sortEvents(items: readonly AgendaItem[]): AgendaItem[] {
  return [...items].sort((a, b) => Number(b.all_day) - Number(a.all_day) || Date.parse(a.start) - Date.parse(b.start));
}

export function weekLabel(days: readonly string[]): string {
  const first = parseDay(days[0]);
  const last = parseDay(days[days.length - 1]);
  if (first.getFullYear() === last.getFullYear() && first.getMonth() === last.getMonth()) {
    return `${first.toLocaleDateString(LOCALE, { day: "2-digit", month: "short" })} – ${last.toLocaleDateString(LOCALE, { day: "2-digit", month: "short" })}`;
  }
  return `${first.toLocaleDateString(LOCALE, { day: "2-digit", month: "short" })} – ${last.toLocaleDateString(LOCALE, { day: "2-digit", month: "short", year: "numeric" })}`;
}

export const weekdayLabel = (day: string) => parseDay(day).toLocaleDateString(LOCALE, { weekday: "short" }).replace(/\.$/, "");
export const dayNumber = (day: string) => pad(parseDay(day).getDate());
export const longDayLabel = (day: string) =>
  parseDay(day).toLocaleDateString(LOCALE, { weekday: "long", day: "2-digit", month: "long" });
export const shortDayLabel = (day: string) =>
  parseDay(day).toLocaleDateString(LOCALE, { weekday: "short", day: "2-digit", month: "short" });
