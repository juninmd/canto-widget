import { useState } from "react";
import { t } from "../../i18n";
import { api } from "../../lib/api";
import type { ExtendedRepeat, Priority, Repeat, Task, TaskContext } from "../../lib/api";
import { REPEAT_LABEL } from "../alerts/reminders";
import { nextPriority, PRIORITY_DOT, PRIORITY_LABEL, PRIORITY_PILL } from "./priority";
import RepeatControl from "./RepeatControl";
import TaskContextControl from "./TaskContextControl";
import { CHIP } from "./chip";
import { ClockIcon, PullIcon } from "../../components/Icons";
import { FocusBadge } from "./FocusControls";
import { ESTIMATES } from "./focus";
import { useRunning } from "./useFocus";
import { contextLabel } from "./taskContext";

const PRIORITIES: Priority[] = ["high", "medium", "low"];

function extendedLabel(r: ExtendedRepeat): string {
  return r.tipo === "monthly" ? t("repeat.monthlyOn", { day: r.day }) : t("repeat.specificDaysLower");
}

/** A task's time, repeat rule, priority and linked PR/MR. Every change saves immediately: there's no "save" to forget. */
export default function TaskDetails({
  task,
  onChange,
  onExtendedRepeat,
  onLinkPr,
  onPriority,
  onEstimate,
  onContext,
  onMoveDay,
  onClose,
}: {
  task: Task;
  onChange: (time: string | null, repeat: Repeat | null) => void;
  onExtendedRepeat: (repeat: ExtendedRepeat | null) => void;
  onLinkPr: (url: string | null) => void;
  onPriority: (priority: Priority | null) => void;
  onEstimate: (minutes: number | null) => void;
  onContext: (context: TaskContext | null) => Promise<boolean>;
  onMoveDay?: (day: string) => void;
  onClose: () => void;
}) {
  const [prUrl, setPrUrl] = useState(task.pr_url ?? "");
  const repeat = task.repetir ?? null;

  return (
    <div
      className="ml-6 flex flex-wrap items-center gap-2 rounded-lg border border-edge bg-ink/60 p-2 text-xs text-muted motion-safe:animate-aba"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <label className="flex items-center gap-1">
        {t("tasks.remindAt")}
        <input
          type="time"
          aria-label={t("tasks.reminderTime", { title: task.title })}
          value={task.hora ?? ""}
          onChange={(e) => onChange(e.target.value || null, repeat)}
          className="canto-field !rounded-md px-1 py-0.5"
        />
      </label>
      <RepeatControl task={task} onLegacy={(r) => onChange(task.hora ?? null, r)} onExtended={onExtendedRepeat} />
      <select
        aria-label={t("tasks.priorityOf", { title: task.title })}
        value={task.priority ?? ""}
        onChange={(e) => onPriority((e.target.value || null) as Priority | null)}
        className="canto-field !rounded-md px-1 py-0.5"
      >
        <option value="">{t("priority.none")}</option>
        {PRIORITIES.map((p) => (
          <option key={p} value={p}>
            {PRIORITY_LABEL[p]}
          </option>
        ))}
      </select>
      <select
        aria-label={t("focus.estimateOf", { title: task.title })}
        value={task.estimate_min ?? ""}
        onChange={(e) => onEstimate(e.target.value ? Number(e.target.value) : null)}
        className="canto-field !rounded-md px-1 py-0.5"
      >
        <option value="">{t("focus.noEstimate")}</option>
        {[...new Set([...ESTIMATES, ...(task.estimate_min ? [task.estimate_min] : [])])]
          .sort((a, b) => a - b)
          .map((m) => (
            <option key={m} value={m}>
              {t("focus.minutes", { min: m })}
            </option>
          ))}
      </select>
      <TaskContextControl task={task} onChange={onContext} />
      {onMoveDay && (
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
      )}
      <label className="flex flex-1 items-center gap-1">
        {t("tasks.prLabel")}
        <input
          type="url"
          aria-label={t("tasks.prLink", { title: task.title })}
          value={prUrl}
          placeholder="https://..."
          onChange={(e) => setPrUrl(e.target.value)}
          onBlur={() => prUrl.trim() !== (task.pr_url ?? "") && onLinkPr(prUrl.trim() || null)}
          onKeyDown={(e) => e.key === "Enter" && onLinkPr(prUrl.trim() || null)}
          className="min-w-0 flex-1 canto-field !rounded-md px-1 py-0.5"
        />
      </label>
      <button type="button" onClick={onClose} className="ml-auto min-h-[24px] px-1 hover:text-fg">
        {t("tasks.close")}
      </button>
    </div>
  );
}

/** The row's actions: the priority dot that cycles it, and the button that opens the details. */
type BadgeProps = { task: Task; open: boolean; onToggle: () => void; onPriority: (priority: Priority | null) => void };

export function TaskBadge({ task, open, onToggle, onPriority }: BadgeProps) {
  const label = task.priority ? PRIORITY_LABEL[task.priority] : t("priority.none");
  return (
    <>
      <button
        type="button"
        onClick={() => onPriority(nextPriority(task.priority))}
        aria-label={t("priority.cycle", { title: task.title, label })}
        title={t("priority.cycle", { title: task.title, label })}
        className="canto-hit grid size-6 shrink-0 place-items-center rounded-md hover:bg-hover active:bg-active"
      >
        <span className={`size-2 rounded-full ${task.priority ? PRIORITY_DOT[task.priority] : "border border-faint"}`} />
      </button>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg active:bg-active aria-expanded:text-accent-text"
        aria-label={t("tasks.scheduleOf", { title: task.title })}
        title={t("tasks.schedule")}
      >
        <ClockIcon />
      </button>
    </>
  );
}

/** Time, ↻, subtask count and PR under the title: on the right they left a narrow window almost no room for it. */
export function TaskMeta({ task, compact = false }: { task: Task; compact?: boolean }) {
  const timed = task.hora || task.repetir || task.extended_repeat;
  const subtasks = task.subtasks && task.subtasks.length > 0;
  const running = useRunning()?.id === task.id;
  const focused = running || !!task.estimate_min || (task.tracked_secs ?? 0) >= 60;
  if (!task.priority && !timed && !subtasks && !task.pr_url && !focused && !task.context) return null;
  return (
    <span className={`${compact ? "" : "mt-1"} flex flex-wrap items-center gap-1`}>
      {task.priority && (
        <span
          title={t("priority.dot", { label: PRIORITY_LABEL[task.priority] })}
          className={`inline-flex h-5 shrink-0 items-center rounded-md px-1.5 text-[11px] font-medium capitalize ${PRIORITY_PILL[task.priority]}`}
        >
          {PRIORITY_LABEL[task.priority]}
        </span>
      )}
      {timed && (
        <span
          className={`${CHIP} tabular-nums`}
          title={task.repetir ? REPEAT_LABEL[task.repetir.tipo] : task.extended_repeat ? extendedLabel(task.extended_repeat) : undefined}
        >
          {task.hora}
          {task.repetir && <span aria-label={t("repeat.repeats", { label: REPEAT_LABEL[task.repetir.tipo] })}> ↻</span>}
          {task.extended_repeat && <span aria-label={t("repeat.repeats", { label: extendedLabel(task.extended_repeat) })}> ↻</span>}
        </span>
      )}
      {task.context && <span className={CHIP}>{contextLabel(task.context)}</span>}
      {focused && <FocusBadge task={task} />}
      {subtasks && (
        <span className={`${CHIP} tabular-nums`} title={t("tasks.subtasks")}>
          {task.subtasks!.filter((s) => s.done).length}/{task.subtasks!.length}
        </span>
      )}
      {task.pr_url && (
        <button
          type="button"
          onClick={() => void api.openLink(task.pr_url!)}
          className="canto-hit grid size-5 shrink-0 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg active:bg-active"
          aria-label={t("tasks.openPrOf", { title: task.title })}
          title={t("tasks.openPr")}
        >
          <PullIcon />
        </button>
      )}
    </span>
  );
}
