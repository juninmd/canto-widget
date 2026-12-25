import { t } from "../../i18n";
import type { Routine, RoutineAction } from "../../lib/api";
import StepIcon from "./StepIcon";
import { programName } from "./routineModel";

type Props = {
  routine: Routine;
  running: boolean;
  onRun: (step: string) => void;
  onCheck: (step: string, done: boolean) => void;
};

/** Where the step goes, in the words the person typed; a webhook shows its host only, never the address. */
function target(a: RoutineAction): string {
  if (a.kind === "page") return a.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  if (a.kind === "program") return [programName(a.path), a.args].filter(Boolean).join(" ");
  return `${a.method} ${a.host}`;
}

/**
 * The routine as a track: one node per step, joined by a line. A node with an action runs it; one without is checked
 * by hand. After a run each node keeps its answer beside it.
 */
export default function RoutineSteps({ routine, running, onRun, onCheck }: Props) {
  const steps = routine.today?.subtasks ?? routine.steps;
  // Yesterday's answer says nothing about a step still open today.
  const ranToday = !!routine.last_run && new Date(routine.last_run.at).toDateString() === new Date().toDateString();
  const results = new Map((ranToday ? routine.last_run!.results : []).map((r) => [r.step, r]));
  return (
    <ol className="flex flex-col">
      {steps.map((step, i) => {
        const action = routine.actions[step.id];
        const kind = action?.kind ?? "manual";
        const result = results.get(step.id);
        const failed = !!result && !result.ok && !step.done;
        const done = routine.today !== null && step.done;
        const label = action
          ? t("routines.step.run", { title: step.title })
          : t(done ? "routines.step.uncheck" : "routines.step.check", { title: step.title });
        return (
          <li key={step.id} data-step={kind} data-done={done || undefined} data-failed={failed || undefined} className="relative flex gap-2.5 pb-2.5 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className={`absolute left-[13px] top-7 bottom-0 w-0.5 ${done ? "bg-accent/60" : "bg-edge"}`} />}
            <button
              type="button"
              aria-label={label}
              title={label}
              aria-pressed={action ? undefined : done}
              disabled={running || (!action && routine.today === null)}
              onClick={() => (action ? onRun(step.id) : onCheck(step.id, !done))}
              className={`grid size-7 shrink-0 place-items-center rounded-full border transition-colors disabled:cursor-default ${
                failed
                  ? "border-danger bg-danger/15 text-danger"
                  : done
                    ? "border-accent bg-accent text-on-accent"
                    : `border-line/70 bg-panel text-muted enabled:hover:border-accent enabled:hover:text-accent-text ${running && action ? "motion-safe:animate-pulse" : ""}`
              }`}
            >
              {(done || action) && <StepIcon kind={done ? "manual" : kind} />}
            </button>
            <span className="flex min-w-0 flex-1 flex-col justify-center">
              <span className={`break-words text-[13px] leading-snug ${done ? "text-muted" : "text-fg"}`}>{step.title}</span>
              {action && (
                <span className={`truncate text-[11px] ${result && !result.ok ? "text-danger" : "text-faint"}`} title={result ? result.detail : target(action)}>
                  {result ? result.detail : target(action)}
                </span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
