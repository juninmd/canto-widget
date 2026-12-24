import { LOCALE } from "../../i18n";

const DAY_MS = 86_400_000;

/** Adds calendar days to a local YYYY-MM-DD without letting DST shorten or repeat a day. */
export function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split("-").map(Number);
  const at = new Date(Date.UTC(year, month - 1, date) + days * DAY_MS);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${at.getUTCFullYear()}-${pad(at.getUTCMonth() + 1)}-${pad(at.getUTCDate())}`;
}

/** A moved task's day as a short readable date ("12/09"), in the app's language. */
export function shortDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date)).toLocaleDateString(LOCALE, {
    day: "2-digit",
    month: "2-digit",
    timeZone: "UTC",
  });
}
