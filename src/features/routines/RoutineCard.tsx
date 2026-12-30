import { useState } from "react";
import { LOCALE, t } from "../../i18n";
import type { Routine } from "../../lib/api";
import ConfirmButton from "../../components/ConfirmButton";
import { ChevronIcon } from "../../components/Icons";
import { shortDayLabel } from "../planner/plannerView";
import RoutineHistory from "./RoutineHistory";
import RoutineSteps from "./RoutineSteps";
import StepIcon from "./StepIcon";
import { daysLabel } from "./routineModel";

type Props = {
  routine: Routine;
  running: boolean;
  startOpen: boolean;
  highlight?: boolean;
  onRun: (step: string | null) => void;
  onCheck: (step: string | null, done: boolean) => void;
  onEdit: () => void;
  onPause: () => void;
  onEnd: () => void;
};

const QUIET = "canto-hit rounded-md px-1.5 text-[11px] text-muted hover:bg-hover hover:text-fg";

function status(r: Routine): string {
  if (r.paused) return t("routines.paused");
  if (r.today) return "";
  return r.next_day ? t("routines.next", { day: shortDayLabel(r.next_day) }) : "";
}

/** One routine: its track of steps, the button that runs them and four weeks of history. */
export default function RoutineCard({ routine: r, running, startOpen, highlight = false, onRun, onCheck, onEdit, onPause, onEnd }: Props) {
  const [open, setOpen] = useState(startOpen);
  const steps = r.today?.subtasks ?? r.steps;
  const finished = r.today !== null && (r.today.done || (steps.length > 0 && steps.every((s) => s.done)));
  const doneSteps = r.today ? steps.filter((s) => s.done).length : 0;
  const withAction = steps.filter((s) => r.actions[s.id]);
  const left = r.today ? withAction.filter((s) => !s.done).length : withAction.length;
  const runLabel = running
    ? t("routines.running")
    : r.today && left === 0
      ? t("routines.runAgain")
      : r.today && left < withAction.length
        ? t("routines.runLeft", { n: left })
        : t("routines.run");
  return (
    <li data-routine={r.title} data-routine-id={r.series} data-highlighted={highlight || undefined} className={`flex flex-col rounded-2xl border bg-ink/40 ${highlight ? "ring-1 ring-accent/50" : ""} ${finished ? "border-accent/45" : "border-edge"} ${r.paused ? "opacity-75" : ""}`}>
      <div className="flex items-center gap-2 p-3">
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
          <span className={`shrink-0 text-faint transition-transform ${open ? "rotate-90" : ""}`}>
            <ChevronIcon dir="right" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="break-words text-sm font-semibold leading-snug text-fg">{r.title}</span>
            <span className="text-[11px] tabular-nums text-muted">{[r.time, daysLabel(r), status(r)].filter(Boolean).join(" · ")}</span>
          </span>
        </button>
        {!open && steps.length > 0 && (
          <span aria-label={t("tasks.subtaskCount", { done: doneSteps, total: steps.length })} role="img" className="flex shrink-0 gap-1 text-faint">
            {steps.slice(0, 5).map((s) => (
              <span key={s.id} className={r.today && s.done ? "text-accent-text" : ""}>
                <StepIcon kind={r.actions[s.id]?.kind ?? "manual"} size={13} />
              </span>
            ))}
          </span>
        )}
        {withAction.length > 0 && !r.paused ? (
          <button
            type="button"
            disabled={running}
            onClick={() => onRun(null)}
            className={`min-h-8 shrink-0 rounded-full px-3 text-xs font-semibold disabled:opacity-70 ${
              r.today && left > 0 ? "bg-accent text-on-accent hover:brightness-110" : "border border-edge text-muted hover:border-line hover:text-fg"
            }`}
          >
            {runLabel}
          </button>
        ) : (
          r.today && (
            <button type="button" onClick={() => onCheck(null, !finished)} className="min-h-8 shrink-0 rounded-full border border-edge px-3 text-xs font-semibold text-muted hover:border-line hover:text-fg">
              {finished ? t("routines.reopen") : t("routines.finish")}
            </button>
          )
        )}
      </div>
      {r.late && <p className="mx-3 mb-3 rounded-lg bg-warn/12 px-2.5 py-1.5 text-[11.5px] text-warn">{t("routines.late", { time: r.time ?? "" })}</p>}
      {open && (
        <div className="flex flex-col gap-3 px-3 pb-3 motion-safe:animate-aba">
          {steps.length > 0 && <RoutineSteps routine={r} running={running} onRun={onRun} onCheck={onCheck} />}
          {r.last_run && (
            <p className="text-[11px] tabular-nums text-faint">
              {t(r.last_run.auto ? "routines.lastAuto" : "routines.lastRun", {
                when: new Date(r.last_run.at).toLocaleString(LOCALE, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }),
              })}
            </p>
          )}
          <RoutineHistory routine={r} />
          <div className="flex items-center gap-1 border-t border-edge/60 pt-2">
            {r.auto && r.time && <span className="mr-auto text-[11px] text-accent-text">{t("routines.auto", { time: r.time })}</span>}
            <span className="ml-auto flex gap-1">
              <button type="button" onClick={onEdit} className={QUIET}>{t("routines.edit")}</button>
              <button type="button" onClick={onPause} className={QUIET}>{r.paused ? t("routines.resume") : t("routines.pause")}</button>
              <ConfirmButton ask={t("routines.endAsk")} yes={t("routines.endYes")} onConfirm={onEnd} className={QUIET}>{t("routines.end")}</ConfirmButton>
            </span>
          </div>
        </div>
      )}
    </li>
  );
}
