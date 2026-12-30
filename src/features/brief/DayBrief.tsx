import { useMemo, useState } from "react";
import { LOCALE, t } from "../../i18n";
import { api, errText, type AgendaItem, type Task } from "../../lib/api";
import FoldBlock from "../../components/FoldBlock";
import { openFold } from "../../lib/useFold";
import { duration, meetingMinutes } from "../tasks/summary";
import { whenLabel } from "../agenda/agenda";
import { clock, greetingFor, pendingInvites, rainRuns } from "./briefModel";
import { briefStats, type BriefStatId } from "./briefStats";
import { CodeBlock, MailBlock, MarketBlock, Stat, TaskList, WeatherBlock, YesterdayBlock } from "./BriefBlocks";
import BriefNowNext from "./BriefNowNext";
import { useBrief } from "./useBrief";

const TAB = "brief";
const PLURAL = (n: number, one: Parameters<typeof t>[0], many: Parameters<typeof t>[0]) => t(n === 1 ? one : many, { n });
const STAT_LABEL: Record<BriefStatId, Parameters<typeof t>[0]> = {
  agenda: "brief.n.meetings",
  tasks: "brief.n.tasks",
  code: "brief.n.reviews",
  mail: "brief.n.mail",
};

/** The morning screen: a sentence for the day, four numbers, then one block per source that has something to say. */
export default function DayBrief({
  day,
  agenda,
  privacy = false,
  now = new Date(),
  onError,
  onChanged,
}: {
  day: string;
  agenda: AgendaItem[];
  privacy?: boolean;
  now?: Date;
  onError: (message: string) => void;
  onChanged: () => void;
}) {
  const { data, ready, reload } = useBrief(day);
  const mask = privacy ? "blur-sm select-none" : "";
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const tasks = data.tasks.map((task) => (task.id in toggled ? { ...task, done: toggled[task.id] } : task));
  const open = tasks.filter((task) => !task.done);
  const attended = agenda.filter((e) => e.response !== "declined");
  const invites = pendingInvites(agenda);
  const minutes = meetingMinutes(attended.filter((e) => !e.all_day));
  const forecast = data.weather?.forecast ?? null;
  const rain = useMemo(() => rainRuns(forecast?.hours ?? [], day), [forecast, day]);
  const meetings = attended.filter((e) => !e.all_day).length;
  const unread = data.mail?.unread ?? 0;
  const hasAgenda = meetings > 0 || invites.length > 0;

  async function toggle(task: Task) {
    setToggled((s) => ({ ...s, [task.id]: !task.done }));
    try {
      await api.taskToggle(task.id);
      onChanged();
    } catch (e) {
      setToggled((s) => ({ ...s, [task.id]: task.done }));
      onError(errText(e));
    }
  }

  const lead = [
    meetings > 0 && `${PLURAL(meetings, "brief.lead.meetings.one", "brief.lead.meetings")}${minutes > 0 ? ` (${duration(minutes)})` : ""}`,
    open.length > 0 && t("brief.lead.tasks", { n: open.length }),
    rain[0] && t("brief.lead.rain", { time: clock(rain[0].start) }),
    data.reviews.length > 0 && PLURAL(data.reviews.length, "brief.lead.reviews.one", "brief.lead.reviews"),
    data.ciFailing.length > 0 && t("brief.lead.ci"),
  ].filter(Boolean);

  const jump = (id: string) => {
    openFold(TAB, id);
    requestAnimationFrame(() => document.getElementById(`fold-${TAB}-${id}`)?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const stats = briefStats({
    meetings,
    invites: invites.length,
    openTasks: open.length,
    reviews: data.reviews.length,
    ciFailing: data.ciFailing.length,
    mine: data.mine.length,
    mentions: data.mentions,
    unread,
  });
  const agendaN = stats.find((s) => s.id === "agenda")?.n ?? 0;
  const codeN = stats.find((s) => s.id === "code")?.n ?? 0;
  const quiet = !hasAgenda && open.length === 0 && !forecast && data.reviews.length === 0 && unread === 0 && data.mine.length === 0;

  return (
    <section aria-label={t("brief.title")}>
      <div>
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-faint">
            {new Date(now).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" })}
          </p>
          <button
            type="button"
            onClick={reload}
            aria-label={t("common.refresh")}
            title={t("common.refresh")}
            className="canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg"
          >
            <span aria-hidden="true">↻</span>
          </button>
        </div>
        <h2 className="mb-1 mt-1 text-[26px] font-bold leading-tight tracking-tight">{t(`brief.greeting.${greetingFor(now)}`)}</h2>
        <p className="mb-4 max-w-[44ch] text-[13.5px] text-muted">{lead.length > 0 ? lead.join(" · ") : ready ? t("brief.lead.empty") : t("brief.loading")}</p>
        <div className="mb-5 grid grid-cols-4" role="group" aria-label={t("brief.shortcuts")}>
          {stats.map((stat) => (
            <button key={stat.id} type="button" onClick={() => jump(stat.id)} className="text-left hover:[&>div]:border-accent" disabled={!stat.shown}>
              <Stat n={stat.n} label={t(STAT_LABEL[stat.id])} danger={stat.danger} />
            </button>
          ))}
        </div>

        {hasAgenda && (
          <FoldBlock tab={TAB} id="agenda" title={t("brief.agenda")} summary={String(agendaN)} className="mb-3">
            <BriefNowNext agenda={attended} privacy={privacy} now={now} onJoin={(url) => void api.openLink(url).catch((e) => onError(errText(e)))} />
            {invites.map((e) => (
              <p key={e.id} className="mt-2 flex items-baseline gap-2 border-t border-edge pt-2 text-[12.5px]">
                <span className="text-faint">{whenLabel(e)}</span>
                <b className={`min-w-0 flex-1 truncate font-medium ${mask}`}>{e.title}</b>
                <span className="text-[10.5px] font-bold uppercase tracking-wider text-warn">{t("brief.invite")}</span>
              </p>
            ))}
          </FoldBlock>
        )}
        {tasks.length > 0 && (
          <FoldBlock tab={TAB} id="tasks" title={t("brief.tasks")} summary={String(open.length)} className="mb-3">
            <TaskList tasks={tasks} privacy={privacy} onToggle={(task) => void toggle(task)} />
          </FoldBlock>
        )}
        {data.weather?.forecast && (
          <FoldBlock tab={TAB} id="weather" title={t("brief.weather")} summary={`${data.weather.forecast.now.temp.toFixed(0)}°`} className="mb-3">
            <WeatherBlock view={data.weather} rain={rain} day={day} />
          </FoldBlock>
        )}
        {(data.reviews.length > 0 || data.ciFailing.length > 0 || data.mine.length > 0 || data.mentions > 0) && (
          <FoldBlock tab={TAB} id="code" title={t("brief.code")} summary={String(codeN)} className="mb-3">
            <CodeBlock reviews={data.reviews} mine={data.mine.length} mentions={data.mentions} failing={data.ciFailing} privacy={privacy} />
          </FoldBlock>
        )}
        {data.mail && unread > 0 && (
          <FoldBlock tab={TAB} id="mail" title={t("brief.mail")} summary={String(unread)} className="mb-3">
            <MailBlock mail={data.mail} privacy={privacy} />
          </FoldBlock>
        )}
        {data.market.length > 0 && (
          <FoldBlock tab={TAB} id="market" title={t("brief.market")} className="mb-3">
            <MarketBlock quotes={data.market} />
          </FoldBlock>
        )}
        {data.yesterday.some((task) => task.done || (task.tracked_secs ?? 0) > 0) && (
          <FoldBlock tab={TAB} id="yesterday" title={t("brief.yesterday")} className="mb-3">
            <YesterdayBlock tasks={data.yesterday} />
          </FoldBlock>
        )}
        {quiet && ready && <p className="text-[12.5px] text-faint">{t("brief.quiet")}</p>}
        {!ready && <p role="status" className="text-[11px] text-faint">{t("brief.loading")}</p>}
      </div>
    </section>
  );
}
