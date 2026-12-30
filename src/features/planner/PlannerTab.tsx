import { useCallback, useEffect, useMemo, useState } from "react";
import { t } from "../../i18n";
import { MOD_KEY } from "../../lib/platform";
import { api, errText, type AgendaItem, type DayTasks, type Task } from "../../lib/api";
import { useCopied } from "../../lib/useCopied";
import { useLatestRequest } from "../../lib/useLatestRequest";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import TaskAddForm from "../tasks/TaskAddForm";
import TaskProgress from "../tasks/TaskProgress";
import { daySummary } from "../tasks/summary";
import PlannerDay from "./PlannerDay";
import WeekStrip from "./WeekStrip";
import { usePlannerJump } from "./usePlannerJump";
import {
  addDays,
  dayStats,
  eventsByDay,
  longDayLabel,
  mondayOf,
  offsetInWeek,
  weekBounds,
  weekDays,
} from "./plannerView";

type Props = {
  today: string;
  version?: number;
  agenda?: AgendaItem[];
  onError: (message: string) => void;
  initialItem?: string; jumpDay?: string; querySeq?: number;
};

const NO_AGENDA: AgendaItem[] = [];
const NO_TASKS: Task[] = [];
/** Weekly planner: distribute tasks across the next days and see each day's load and agenda. */
export default function PlannerTab({ today, version, agenda = NO_AGENDA, onError, initialItem, jumpDay, querySeq }: Props) {
  const [weekStart, setWeekStart] = useState(() => mondayOf(today));
  const [selected, setSelected] = useState(today);
  const [groups, setGroups] = useState<DayTasks[] | null>(null);
  const [weekEvents, setWeekEvents] = useState<AgendaItem[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, flashCopied] = useCopied();
  const { bump, isLatest } = useLatestRequest();
  const days = useMemo(() => weekDays(weekStart), [weekStart]);
  const bounds = useMemo(() => weekBounds(weekStart), [weekStart]);
  const reload = useCallback(async () => {
    const id = bump();
    setLoading(true);
    try {
      const list = await api.tasksRange(bounds.fromDay, bounds.toDay);
      if (!isLatest(id)) return;
      setGroups(list ?? []);
      setError("");
    } catch (e) {
      if (!isLatest(id)) return;
      setError(errText(e));
    } finally {
      if (isLatest(id)) setLoading(false);
    }
  }, [bounds.fromDay, bounds.toDay, bump, isLatest]);

  useEffect(() => {
    setGroups(null);
    setError("");
    void reload();
  }, [reload, version]);

  useEffect(() => {
    setWeekStart(mondayOf(today));
    setSelected(today);
  }, [today]);

  useEffect(() => {
    let live = true;
    api
      .reportAgenda(bounds.fromMs, bounds.toMs)
      .then((items) => live && setWeekEvents(items ?? []))
      .catch(() => live && setWeekEvents([]));
    return () => {
      live = false;
    };
  }, [bounds.fromMs, bounds.toMs, version]);

  const eventsByDate = useMemo(() => {
    const seen = new Map<string, AgendaItem>();
    for (const event of [...weekEvents, ...agenda]) seen.set(event.id, event);
    return eventsByDay([...seen.values()]);
  }, [weekEvents, agenda]);

  const stats = useMemo(() => dayStats(days, groups), [days, groups]);
  const eventCounts = useMemo(
    () => Object.fromEntries(Object.entries(eventsByDate).map(([day, list]) => [day, list.length])),
    [eventsByDate],
  );
  const selectedTasks = groups?.find((group) => group.day === selected)?.tasks ?? NO_TASKS;
  const selectedEvents = eventsByDate[selected] ?? NO_AGENDA;
  const selectedDone = selectedTasks.filter((task) => task.done).length;

  function pickDay(day: string) {
    if (!days.includes(day)) setWeekStart(mondayOf(day));
    setSelected(day);
  }
  function shiftWeek(delta: -1 | 1) {
    const nextStart = addDays(weekStart, delta * 7);
    setWeekStart(nextStart);
    setSelected(addDays(nextStart, offsetInWeek(selected)));
  }

  function goToday() {
    setWeekStart(mondayOf(today));
    setSelected(today);
  }
  usePlannerJump({ item: initialItem, day: jumpDay, seq: querySeq, pick: pickDay });

  function reorder(ids: string[]) {
    const day = selected;
    setGroups((prev) =>
      prev?.map((group) => {
        if (group.day !== day) return group;
        const byId = new Map(group.tasks.map((task) => [task.id, task]));
        return { ...group, tasks: ids.flatMap((id) => { const hit = byId.get(id); return hit ? [hit] : []; }) };
      }) ?? prev,
    );
    void (async () => {
      try {
        await api.tasksReorder(day, ids);
        await reload();
      } catch (e) {
        onError(errText(e));
        await reload();
      }
    })();
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(daySummary(selected, selectedTasks, selectedEvents));
      flashCopied("text");
    } catch {
      onError(t("summary.copyFailed", { mod: MOD_KEY }));
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5 [&>*]:shrink-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-fg">{t("planner.tab")}</p>
          <p className="text-[10.5px] leading-snug text-faint">{t("planner.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => void copySummary()}
          disabled={groups === null}
          className="canto-hit inline-flex min-h-[28px] shrink-0 items-center gap-1.5 rounded-lg border border-edge bg-ink/40 px-2.5 text-[11px] font-medium text-muted transition-colors hover:border-line/70 hover:bg-hover/60 hover:text-fg disabled:cursor-default disabled:opacity-55"
        >
          {copied ? t("planner.copied") : t("planner.copy")}
        </button>
      </div>

      <WeekStrip
        days={days}
        selected={selected}
        today={today}
        stats={stats}
        events={eventCounts}
        onSelect={pickDay}
        onWeek={shiftWeek}
        onToday={goToday}
      />

      {error && <ErrorBanner message={error} onRetry={() => void reload()} busy={loading} />}

      <TaskAddForm today={selected} reload={reload} onError={onError} />

      {groups === null ? (
        error ? null : <Skeleton label={t("planner.loading")} rows={4} />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2 className="min-w-0 truncate text-[11.5px] font-semibold text-fg">
              {t("planner.tasksHeading", { date: longDayLabel(selected) })}
            </h2>
            <TaskProgress done={selectedDone} total={selectedTasks.length} />
          </div>
          <PlannerDay
            key={selected}
            day={selected}
            tasks={selectedTasks}
            events={selectedEvents}
            onError={onError}
            onReload={reload}
            onReorder={reorder}
            initialItem={initialItem} querySeq={querySeq}
          />
        </>
      )}
    </div>
  );
}
