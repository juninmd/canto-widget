import { useState } from "react";
import { t } from "../../i18n";
import type { Routine } from "../../lib/api";
import { useJumpTarget } from "../../lib/useJumpTarget";
import EmptyState from "../../components/EmptyState";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import RoutineCard from "./RoutineCard";
import RoutineForm from "./RoutineForm";
import StepIcon from "./StepIcon";
import { WORKDAYS, formOf, newStep, type RoutineForm as Form } from "./routineModel";
import { useRoutines } from "./useRoutines";

type Props = { today: string; version?: number; onError: (message: string) => void; initialItem?: string; querySeq?: number };

const blank = (): Form => ({ title: "", time: "", days: WORKDAYS, monthDay: null, auto: true, steps: [] });

/** Starting points for an empty tab: the shape is there, the addresses are the person's. */
const examples = (): Form[] => [
  { ...blank(), title: t("routines.example.start"), time: "08:30", steps: [newStep("page"), newStep("program"), newStep("manual", { title: t("routines.example.agenda") })] },
  { ...blank(), title: t("routines.example.end"), time: "18:00", steps: [newStep("manual", { title: t("routines.example.pending") }), newStep("webhook")] },
];

/** Groups of steps that repeat: pages, programs and webhooks run with one click or at their time. */
export default function RoutinesTab({ today, version, onError, initialItem, querySeq }: Props) {
  const { routines, error, running, reload, run, save, check, pause, end } = useRoutines(today, version, onError);
  const [form, setForm] = useState<{ series: string | null; initial: Form } | null>(null);
  const [openSeries, setOpenSeries] = useState<string | null>(null);
  useJumpTarget(initialItem, querySeq, routines !== null, (id) => {
    setOpenSeries(id);
    requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll<HTMLElement>("[data-routine-id]")).find((el) => el.dataset.routineId === id);
      card?.scrollIntoView?.({ block: "nearest" });
    });
  });

  if (form) {
    return (
      <RoutineForm
        initial={form.initial}
        editing={form.series !== null}
        onSave={(draft, auto) => save(form.series, draft, auto)}
        onClose={() => setForm(null)}
        onError={onError}
      />
    );
  }

  const due = (routines ?? []).filter((r) => r.today);
  const isDone = (r: Routine) => r.today!.done || (!!r.today!.subtasks?.length && r.today!.subtasks.every((s) => s.done));
  const first = due.find((r) => !isDone(r))?.series ?? routines?.[0]?.series;
  return (
    <div className="flex h-full min-h-0 flex-col gap-3 overflow-y-auto pr-0.5 [&>*]:shrink-0">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs text-muted">{due.length > 0 ? t("routines.todayCount", { done: due.filter(isDone).length, total: due.length }) : t("routines.subtitle")}</p>
        <button type="button" data-shortcut="new" onClick={() => setForm({ series: null, initial: blank() })} className={`min-h-8 rounded-full px-3.5 text-xs font-semibold ${routines?.length ? "border border-edge text-fg hover:border-line hover:bg-hover" : "bg-accent text-on-accent hover:brightness-110"}`}>
          {t("routines.new")}
        </button>
      </div>
      {error && <ErrorBanner message={error} onRetry={() => void reload()} />}
      {routines === null && !error && <Skeleton label={t("routines.loading")} rows={3} />}
      {routines && routines.length > 0 && (
        <ul aria-label={t("routines.tab")} className="flex flex-col gap-2.5">
          {routines.map((r) => {
            const jumped = r.series === openSeries;
            return (
              <RoutineCard
                key={jumped ? `${r.series}:${querySeq ?? 0}` : r.series}
                routine={r}
                running={running.has(r.series)}
                startOpen={r.series === first || jumped}
                highlight={jumped}
                onRun={(step) => void run(r.series, step)}
                onCheck={(step, done) => r.today && void check(r.today.id, step, done)}
                onEdit={() => setForm({ series: r.series, initial: formOf(r) })}
                onPause={() => void pause(r.series, !r.paused)}
                onEnd={() => void end(r.series)}
              />
            );
          })}
        </ul>
      )}
      {routines?.length === 0 && (
        <ul className="flex flex-col gap-3">
          <EmptyState icon={<StepIcon kind="webhook" size={22} />} title={t("routines.empty")} description={t("routines.emptyHint")} />
          <li className="grid grid-cols-2 gap-2">
            {examples().map((e) => (
              <button key={e.title} type="button" onClick={() => setForm({ series: null, initial: e })} className="flex flex-col gap-2 rounded-2xl border border-edge bg-ink/40 p-3 text-left hover:border-accent">
                <span className="text-[13px] font-semibold text-fg">{e.title}</span>
                <span className="flex items-center gap-1.5 text-faint">
                  {e.steps.map((s) => <StepIcon key={s.key} kind={s.kind} />)}
                  <span className="ml-auto text-[11px] tabular-nums">{e.time}</span>
                </span>
              </button>
            ))}
          </li>
        </ul>
      )}
    </div>
  );
}
