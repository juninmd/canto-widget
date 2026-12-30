import type { Task } from "../../lib/api";
import type { PlanBlock } from "../tasks/dayPlan";
import { t } from "../../i18n";
import type { TrayPlan } from "./agendaTrayPlan";
import { planTray } from "./agendaTrayPlan";

type Props = {
  tasks: Task[];
  blocks: PlanBlock[];
  nowMin: number;
  onSchedule: (task: Task, time: string) => void;
  onScheduleAll?: (planned: TrayPlan[]) => void;
  busy?: boolean;
  privacy?: boolean;
};

/** Open tasks with no time: one tap books each into the first free slot. */
export default function AgendaTray({ tasks, blocks, nowMin, onSchedule, onScheduleAll, busy = false, privacy = false }: Props) {
  if (tasks.length === 0) return null;
  const mask = privacy ? "blur-sm select-none" : "";
  const planned = planTray(tasks, blocks, nowMin);
  const canScheduleAll = planned.length > 1 && planned.some((p) => p.time !== null);
  return (
    <section className="space-y-1">
      <p className="flex items-center justify-between gap-2 text-[11px]">
        <span className="font-semibold text-muted">{t("plan.unscheduled")}</span>
        {canScheduleAll ? (
          <button
            type="button"
            disabled={busy || !onScheduleAll}
            onClick={() => onScheduleAll?.(planned)}
            className="canto-hit shrink-0 whitespace-nowrap rounded-md border border-line px-1.5 py-0.5 font-medium text-accent-text hover:border-accent disabled:opacity-50"
          >
            {t("plan.scheduleAll", { n: planned.length })}
          </button>
        ) : (
          <span className="text-faint">{t("agenda.rail.trayHint")}</span>
        )}
      </p>
      <ul className="flex gap-1.5 overflow-x-auto pb-1">
        {planned.map(({ task, time }) => (
          <li key={task.id} className="shrink-0">
            <button
              type="button"
              disabled={time === null}
              onClick={() => time !== null && onSchedule(task, time)}
              title={time === null ? t("plan.noSlot") : privacy ? undefined : t("plan.schedule", { title: task.title, time })}
              className="canto-hit flex min-h-[24px] max-w-48 items-center rounded-md border border-line px-2 py-1 text-xs text-fg hover:border-accent disabled:opacity-50"
            >
              <span className={`truncate ${mask}`}>{task.title}</span>
              {task.estimate_min ? <span className="ml-1 shrink-0 text-muted">· {t("plan.taskMin", { min: task.estimate_min })}</span> : null}
              {time !== null ? (
                <span className="ml-1 shrink-0 font-medium text-accent-text">· {time}</span>
              ) : (
                <span className="ml-1 shrink-0 text-muted">{t("plan.noSlot")}</span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
