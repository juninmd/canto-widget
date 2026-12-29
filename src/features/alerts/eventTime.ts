import { useEffect, useState } from "react";
import type { AgendaItem } from "../../lib/api";
import { hour, minutesUntil, status, whenLabel } from "../agenda/agenda";
import { t } from "../../i18n";

const MINUTE = 60_000;

/** "em 45 s", "começou agora", "começou há 2 min": the closer the start, the finer the count. */
export function startsIn(event: AgendaItem, now = new Date()): string {
  if (event.all_day) return t("agenda.allDay");
  const left = minutesUntil(event, now) * MINUTE;
  if (!Number.isFinite(left)) return "";
  if (left >= MINUTE) return status(event, now).label;
  if (left > 0) return t("alert.event.inSeconds", { n: Math.ceil(left / 1000) });
  if (new Date(event.end).getTime() <= now.getTime()) return t("agenda.ended");
  const gone = Math.floor(-left / MINUTE);
  if (gone >= 60) return t("agenda.now");
  return gone < 1 ? t("alert.event.justStarted") : t("alert.event.started", { n: gone });
}

/** The countdown, redrawn each second only in the minute before the start. */
export function useStartsIn(event: AgendaItem): string {
  const [label, setLabel] = useState(() => startsIn(event));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      setLabel(startsIn(event));
      const left = minutesUntil(event) * MINUTE;
      if (Number.isFinite(left)) timer = setTimeout(tick, left > 0 && left < MINUTE + 1000 ? 1000 : 10_000);
    };
    tick();
    return () => clearTimeout(timer);
    // The feed hands over a new object on every read; only another time changes the count.
  }, [event.id, event.start, event.end, event.all_day]);
  return label;
}

/** "14:00 às 15:00"; the end carries its day when it is another one. */
export function eventRange(event: AgendaItem): string {
  if (event.all_day) return t("agenda.allDay");
  const start = new Date(event.start);
  const end = new Date(event.end);
  if (Number.isNaN(end.getTime()) || end <= start) return hour(event);
  const last = { ...event, start: event.end };
  return t("alert.event.range", { start: hour(event), end: start.toDateString() === end.toDateString() ? hour(last) : whenLabel(last) });
}

/** The address of an event: its own link when the place is one, a map otherwise. */
export function placeUrl(location: string): string {
  const place = location.trim();
  return /^https?:\/\/\S+$/i.test(place) ? place : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;
}
