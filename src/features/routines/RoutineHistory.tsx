import { LOCALE, t } from "../../i18n";
import type { Routine, RoutineDayState } from "../../lib/api";
import { parseDay } from "../planner/plannerView";

const CELL: Record<RoutineDayState, string> = {
  done: "bg-accent",
  partial: "bg-accent/40",
  missed: "bg-danger/35",
  open: "ring-1 ring-inset ring-accent",
  off: "bg-edge/45",
};
const NAME: Record<RoutineDayState, string> = {
  done: t("routines.day.done"),
  partial: t("routines.day.partial"),
  missed: t("routines.day.missed"),
  open: t("routines.day.open"),
  off: t("routines.day.off"),
};

/** Four weeks in one line, today at the right end, and how many days in a row it was done. */
export default function RoutineHistory({ routine }: { routine: Routine }) {
  const { history, streak, best } = routine;
  const done = history.filter((d) => d.state === "done").length;
  const due = history.filter((d) => d.state !== "off" && d.state !== "open").length;
  return (
    <div className="flex flex-col gap-1.5">
      <div role="img" aria-label={t("routines.historyAria", { done, total: Math.max(due, done) })} className="grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${history.length || 1}, minmax(0, 1fr))` }}>
        {history.map((d) => (
          <span
            key={d.day}
            data-state={d.state}
            title={`${parseDay(d.day).toLocaleDateString(LOCALE, { weekday: "short", day: "2-digit", month: "short" })}: ${NAME[d.state]}`}
            className={`h-3 rounded-[3px] ${CELL[d.state]}`}
          />
        ))}
      </div>
      <p className="flex justify-between text-[11px] tabular-nums text-faint">
        <span>{streak > 0 ? t("routines.streak", { n: streak }) : t("routines.noStreak")}</span>
        {best > streak && <span>{t("routines.best", { n: best })}</span>}
      </p>
    </div>
  );
}
