import { t } from "../../i18n";
import type { Task } from "../../lib/api";
import { shiftDay } from "./defer";

const CHIP_BTN =
  "canto-hit inline-flex h-6 items-center justify-center rounded-md bg-edge px-1.5 text-[11px] text-muted hover:bg-hover hover:text-fg active:bg-active";

/** Quick day moves beside the date field: one day, a week, or any date. Hidden for repeated series. */
export default function TaskDeferControl({ task, onMoveDay }: { task: Task; onMoveDay?: (day: string) => void }) {
  if (!onMoveDay || task.repetir || task.extended_repeat) return null;
  const days = [1, 7];
  return (
    <div className="flex flex-wrap items-center gap-1">
      <div role="group" aria-label={t("tasks.deferOf", { title: task.title })} className="flex items-center gap-1">
        <span>{t("tasks.deferLabel")}</span>
        {days.map((n) => {
          const target = shiftDay(task.day, n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => onMoveDay(target)}
              aria-label={t("tasks.deferDaysAria", { title: task.title, n })}
              title={t("tasks.deferDaysAria", { title: task.title, n })}
              className={CHIP_BTN}
            >
              {t("tasks.deferDays", { n })}
            </button>
          );
        })}
      </div>
      <label className="flex items-center gap-1">
        {t("planner.moveTo")}
        <input
          type="date"
          aria-label={t("planner.moveTask", { title: task.title })}
          value={task.day}
          onChange={(e) => {
            if (e.target.value && e.target.value !== task.day) onMoveDay(e.target.value);
          }}
          className="canto-field !rounded-md px-1 py-0.5"
        />
      </label>
    </div>
  );
}
