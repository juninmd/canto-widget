import { useEffect, useMemo, useState } from "react";
import { api, errText, todayLocal, type RsvpAnswer } from "../../lib/api";
import { t } from "../../i18n";
import AgendaControlRow from "./AgendaControlRow";
import AgendaConnectNotice from "./AgendaConnectNotice";
import AgendaHero from "./AgendaHero";
import AgendaRail from "./AgendaRail";
import AgendaRibbon from "./AgendaRibbon";
import AgendaTray from "./AgendaTray";
import AgendaEmpty from "./AgendaEmpty";
import AgendaWeek from "./AgendaWeek";
import ErrorBanner from "../../components/ErrorBanner";
import { conflicts, freeLabel, nextFree } from "./agendaFree";
import { meetToJoin, minuteOf } from "./railEntries";
import { dayBlocks, unscheduled } from "../tasks/dayPlan";
import { useAgendaBooking } from "./useAgendaBooking";
import Skeleton from "../../components/Skeleton";
import type { Agenda } from "./useAgenda";
import TranscriptsTab from "../transcripts/TranscriptsTab";
import { readView, saveView, type AgendaView } from "./agendaView";
import { useEventJump } from "./useEventJump";
import { clockFor, shiftDay } from "./agendaDay";
import { useDayAgenda } from "./useDayAgenda";
import { useWeekAgenda } from "./useWeekAgenda";
import { mondayOf } from "../planner/plannerView";
import { useDayTasks } from "../tasks/useDayTasks";
import { useAgendaKeys } from "./useAgendaKeys";
import { useRefreshEvent } from "../../lib/useRefreshEvent";
import { useQuerySeed } from "../../lib/useQuerySeed";
import { readPicked, savePicked } from "./agendaPicked";
import { googleGate } from "../google/google";
import GoogleGate from "../google/GoogleGate";
import { testEvent } from "./agendaTestEvent";
import { clockLabel } from "../../lib/clockLabel";
import FoldBlock from "../../components/FoldBlock";

const systemNow = () => new Date();

export default function AgendaTab({
  agenda: live,
  privacy = false,
  onError,
  onOpenSettings,
  onBooked,
  now = systemNow,
  today = todayLocal(),
  version = 0,
  initialQuery,
  querySeq,
  initialEvent,
  initialMeet,
  initialFile,
}: {
  agenda: Agenda;
  onError: (m: string) => void;
  privacy?: boolean;
  onOpenSettings?: () => void;
  onBooked?: (message: string) => void;
  now?: () => Date;
  today?: string;
  version?: number;
  /** A global-search jump: the view it saved is applied and the transcripts search takes the query. */
  initialQuery?: string;
  querySeq?: number;
  initialEvent?: string;
  initialMeet?: string;
  initialFile?: string;
}) {
  // Following `today` (null) keeps the tab on the live day across midnight; picking a date pins it.
  const [picked, setPicked] = useState<string | null>(readPicked);
  const [view, setView] = useState<AgendaView>(readView);
  const day = picked ?? today;
  const weekStart = mondayOf(day);
  const isToday = day === today;
  const pickDay = (d: string) => {
    const next = d === today ? null : d;
    savePicked(next);
    setPicked(next);
  };
  const dayAgenda = useDayAgenda(day, today, live, view === "today");
  const weekAgenda = useWeekAgenda(weekStart, view === "week");
  const { items, loading, error, fetchedAt, reload } = view === "week" ? weekAgenda : dayAgenda;
  const [open, setOpen] = useState<string | null>(null);
  const [clock, setClock] = useState(now);
  useEffect(() => {
    const tick = setInterval(() => setClock(now()), 30_000);
    return () => clearInterval(tick);
  }, [now]);
  const at = clockFor(day, today, clock, items);
  const clashes = useMemo(() => conflicts(items), [items]);
  const allDay = items.filter((e) => e.all_day);
  useQuerySeed(initialQuery, querySeq, () => setView(readView()));
  useEventJump({ event: initialEvent, meet: initialMeet, seq: querySeq, show: (id) => { setView("today"); setPicked(null); setOpen(id); }, onError });
  const [reloadTasks, setReloadTasks] = useState(0);
  const { tasks, error: tasksError } = useDayTasks(day, view === "today", version, reloadTasks);
  const { schedule, scheduleAll, schedulingAllBusy } = useAgendaBooking({
    onError,
    onBooked,
    onScheduled: () => setReloadTasks((n) => n + 1),
  });
  const hasDay = items.length > 0 || tasks.some((k) => !k.done && k.hora);
  const pick = (v: AgendaView) => {
    setView(v);
    saveView(v);
  };
  useAgendaKeys(view !== "meetings", (k) => {
    const step = view === "week" ? 7 : 1;
    if (k !== "join") return pickDay(k === "today" ? today : shiftDay(day, k === "prev" ? -step : step));
    // Another day's clock is made up: only today's meeting in progress (or about to start) is joinable.
    const meet = isToday ? meetToJoin(items, now())?.meet : null;
    if (meet) void api.openLink(meet).catch((e) => onError(errText(e)));
  });

  const [answering, setAnswering] = useState<string | null>(null);
  function respond(id: string, answer: RsvpAnswer) {
    if (answering) return;
    setAnswering(id);
    api
      .agendaRespond(id, answer)
      .then(() => {
        refresh();
        onBooked?.(t(`agenda.responded.${answer}`));
      })
      .catch((e) => onError(errText(e)))
      .finally(() => setAnswering(null));
  }
  const openLink = (url: string) => void api.openLink(url).catch((e) => onError(errText(e)));

  const refresh = () => {
    void reload();
    setReloadTasks((n) => n + 1);
  };
  useRefreshEvent("agenda", refresh);
  const gate = googleGate(error), disconnected = gate === "connect";
  const stale = fetchedAt && items.length > 0 ? t("common.staleFailed", { time: clockLabel(fetchedAt), error }) : t("common.loadFailed", { error });

  return (
    <div className="flex h-full flex-col gap-2">
      <AgendaControlRow
        view={view} onPickView={pick} day={day} weekStart={weekStart} today={today} onPickDay={pickDay}
        loading={loading} fetchedAt={fetchedAt} onRefresh={refresh} onTestAlert={() => void api.alertOpen(testEvent()).catch((e) => onError(errText(e)))}
      />

      {view !== "meetings" && error && !gate && <ErrorBanner message={stale} onRetry={() => void reload()} busy={loading} />}
      {view !== "meetings" && gate === "reconnect" && <GoogleGate kind="reconnect" onConnected={refresh} />}
      {view === "today" && tasksError && <ErrorBanner message={t("agenda.tasksFailed", { error: tasksError })} onRetry={() => setReloadTasks((n) => n + 1)} />}

      {view === "today" && isToday && items.length > 0 && (
        <p role="status" className="rounded-md bg-edge/60 px-2 py-1 text-[11px] font-medium text-muted">{freeLabel(nextFree(items, at), at)}</p>
      )}

      {view === "meetings" ? (
        <div key="meetings" className="min-h-0 flex-1 motion-safe:animate-aba">
          <TranscriptsTab privacy={privacy} initialQuery={initialQuery} querySeq={querySeq} initialItem={initialFile} onError={onError} />
        </div>
      ) : view === "week" ? (
        <div key={`week-${weekStart}`} className="flex-1 space-y-2 overflow-y-auto pr-1 motion-safe:animate-aba">
          {disconnected && <AgendaConnectNotice onOpenSettings={onOpenSettings} />}
          <AgendaWeek
            weekStart={weekStart} today={today} selected={day} now={clock} items={items} loading={loading} privacy={privacy}
            onPickDay={(d) => { pickDay(d); pick("today"); }} onOpenEvent={(id, d) => { pickDay(d); pick("today"); setOpen(id); }}
          />
        </div>
      ) : (
        <div key={`today-${day}`} className="flex-1 space-y-3 overflow-y-auto pr-1 motion-safe:animate-aba">
          {hasDay && disconnected && <AgendaConnectNotice onOpenSettings={onOpenSettings} />}
          {hasDay && (
            <>
              <FoldBlock tab="agenda" id="hero" title={t("fold.agenda.hero")}>
                <AgendaHero items={items} privacy={privacy} now={at} relative={isToday} clashes={clashes} onDetails={setOpen} onOpen={openLink} />
              </FoldBlock>
              <FoldBlock tab="agenda" id="ribbon" title={t("fold.agenda.ribbon")}>
                <AgendaRibbon items={items} tasks={tasks} now={at} />
              </FoldBlock>
              {allDay.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {allDay.map((e) => (
                    <li key={e.id} className="rounded-full bg-hover px-2.5 py-0.5 text-[11px] text-muted">
                      <span className={privacy ? "blur-sm select-none" : ""}>{e.title}</span> · {t("agenda.allDay")}
                    </li>
                  ))}
                </ul>
              )}
              <AgendaRail items={items} tasks={tasks} now={at} privacy={privacy} live={isToday} clashes={clashes} open={open} onToggle={(id) => setOpen(open === id ? null : id)} onSchedule={schedule} onOpen={openLink} onRespond={respond} answering={answering} />
            </>
          )}
          {!hasDay && loading && !error && <Skeleton label={t("agenda.loading")} />}
          {!hasDay && !loading && (!error || disconnected) && <AgendaEmpty notConnected={disconnected} isToday={isToday} onOpenSettings={onOpenSettings} />}
          <AgendaTray tasks={unscheduled(tasks)} blocks={dayBlocks(items, tasks, at)} nowMin={minuteOf(at)} privacy={privacy} onSchedule={schedule} onScheduleAll={scheduleAll} busy={schedulingAllBusy} />
        </div>
      )}
    </div>
  );
}
