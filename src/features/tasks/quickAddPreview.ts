import { LOCALE } from "../../i18n";
import type { Priority } from "../../lib/api";
import { parseQuickTask } from "./quickAdd";

export type QuickAddPreview = {
  day: string | null; // formatted "sáb., 10/10", only when different from `today`
  time: string | null; // "14:30"
  priority: Priority | null;
};

/** The day a task went to when it is not the one on screen. */
export const dayLabel = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(LOCALE, { weekday: "short", day: "2-digit", month: "2-digit" });

/** Runs the same parser as TaskAddForm so the chips always match what Enter will save. */
export function quickAddPreview(raw: string, today: string, now = new Date()): QuickAddPreview {
  const quick = parseQuickTask(raw, now);
  return {
    day: quick.day && quick.day !== today ? dayLabel(quick.day) : null,
    time: quick.time,
    priority: quick.priority ?? null,
  };
}
