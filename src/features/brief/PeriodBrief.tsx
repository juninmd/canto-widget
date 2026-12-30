import { useMemo } from "react";
import { t } from "../../i18n";
import { api, errText, type ForgeItem } from "../../lib/api";
import FoldBlock from "../../components/FoldBlock";
import { minutesOf } from "../tasks/focus";
import { dayStart, duration, meetingMinutes } from "../tasks/summary";
import { attended, meetingGroups, periodTitle, workdayTotals } from "../tasks/periodSummary";
import { EMPTY_PERIOD, usePeriodData } from "../tasks/usePeriodData";
import { LOCALE } from "../../i18n";
import { Stat } from "./BriefBlocks";

const TAB = "home-period";
const rowCls = "flex items-baseline gap-2 border-b border-edge py-1.5 last:border-b-0";
const shortDay = (day: string, weekday = false) =>
  new Date(dayStart(day)).toLocaleDateString(LOCALE, { day: "2-digit", month: "2-digit", ...(weekday && { weekday: "short" }) });

/** The same flat layout as the day's brief, looking back over the week or the month. */
export default function PeriodBrief({ period, today, privacy = false, onError }: { period: "week" | "month"; today: string; privacy?: boolean; onError: (m: string) => void }) {
  const { bounds, vault, agenda, forges } = usePeriodData(period, today, onError);
  const mask = privacy ? "blur-sm select-none" : "";
  const v = vault ?? EMPTY_PERIOD;
  const meetings = useMemo(() => attended(agenda?.items ?? []), [agenda]);
  const minutes = meetingMinutes(meetings);
  const groups = useMemo(() => meetingGroups(agenda?.items ?? []), [agenda]);
  const days = useMemo(() => workdayTotals(bounds, { vault: v, agenda: agenda?.items ?? [], forges }), [bounds, v, agenda, forges]);
  const focus = minutesOf(v.focused_secs ?? 0);
  const total = (k: "opened" | "merged" | "reviewed" | "closed", list?: ForgeItem[]) => Math.max(forges?.totals?.[k] ?? 0, list?.length ?? 0);
  const merged = total("merged", forges?.merged);
  const ready = vault && agenda && forges;
  const empty = ready && v.done_total === 0 && v.notes_total === 0 && meetings.length === 0 && merged === 0 && focus === 0 && total("opened", forges?.items) === 0 && total("reviewed", forges?.reviewed) === 0 && total("closed", forges?.closed) === 0;
  const maxTasks = Math.max(1, ...days.map((d) => d.tasks));
  const open = (url: string) => void api.openLink(url).catch((e) => onError(errText(e)));
  const prs: [string, ForgeItem[], number][] = [
    [t("summary.mergedPrs"), forges?.merged ?? [], merged],
    [t("summary.openedPrs"), forges?.items ?? [], total("opened", forges?.items)],
    [t("summary.reviewedPrs"), forges?.reviewed ?? [], total("reviewed", forges?.reviewed)],
    [t("summary.closedPrs"), forges?.closed ?? [], total("closed", forges?.closed)],
  ];

  return (
    <section aria-label={t("report.heading")}>
      <h2 className="mb-4 mt-1 text-[22px] font-bold leading-tight tracking-tight">{periodTitle(period, bounds).replace(/^#+\s*/, "")}</h2>
      <div className="mb-5 grid grid-cols-4">
        <Stat n={v.done_total} label={t("brief.n.done")} />
        <Stat n={meetings.length} label={t("brief.n.meetings")} />
        <Stat n={merged} label={t("brief.n.merged")} />
        <Stat n={focus > 0 ? duration(focus) : "0"} label={t("brief.n.focus")} />
      </div>
      {!ready && <p role="status" className="mb-3 text-[11px] text-faint">{t("report.loading")}</p>}
      {empty && <p className="text-[12.5px] text-faint">{t("report.empty")}</p>}
      {period === "week" && days.some((d) => d.tasks > 0 || d.minutes > 0) && (
        <FoldBlock tab={TAB} id="days" title={t("report.byWorkday")} className="mb-3">
          <ul>
            {days.map((d) => (
              <li key={d.day} className="grid grid-cols-[92px_1fr_auto] items-center gap-3 py-1 text-[12.5px]">
                <span className="whitespace-nowrap text-muted">{shortDay(d.day, true)}</span>
                <span className="h-1.5 bg-edge"><i className="block h-full bg-fg" style={{ width: `${(d.tasks / maxTasks) * 100}%` }} /></span>
                <span className="tabular-nums text-faint">{d.tasks} · {duration(d.minutes)}</span>
              </li>
            ))}
          </ul>
        </FoldBlock>
      )}
      {groups.length > 0 && (
        <FoldBlock tab={TAB} id="meetings" title={t("summary.meetings")} summary={duration(minutes)} className="mb-3">
          <ul>
            {groups.map((g) => (
              <li key={g.title} className={rowCls}>
                <span className={`min-w-0 flex-1 truncate text-[13px] ${mask}`}>{g.title}</span>
                <span className="text-[11.5px] tabular-nums text-faint">{t("report.meetingGroup", { title: "", count: g.count, time: duration(g.minutes) }).trim()}</span>
              </li>
            ))}
          </ul>
        </FoldBlock>
      )}
      {v.done_total > 0 && (
        <FoldBlock tab={TAB} id="done" title={t("report.done")} summary={String(v.done_total)} className="mb-3">
          <ul>
            {v.done.map((task, i) => (
              <li key={`${task.day}-${i}`} className={rowCls}>
                <span className={`min-w-0 flex-1 text-[13px] ${mask}`}>{task.title}</span>
                <span className="text-[11px] text-faint">{shortDay(task.day)}</span>
              </li>
            ))}
            {v.done_total > v.done.length && <li className="py-1.5 text-[11.5px] text-faint">{t("report.more", { count: v.done_total - v.done.length })}</li>}
          </ul>
        </FoldBlock>
      )}
      {prs.map(([title, list, count]) =>
        count > 0 ? (
          <FoldBlock key={title} tab={TAB} id={`pr-${title}`} title={title} summary={String(count)} className="mb-3">
            <ul>
              {list.map((i) => (
                <li key={i.url} className={rowCls}>
                  <button type="button" onClick={() => open(i.url)} className="min-w-0 flex-1 truncate text-left text-[13px] hover:underline">
                    <span className={`text-accent-text ${mask}`}>{i.reference}</span> <span className={mask}>{i.title}</span>
                  </button>
                </li>
              ))}
              {count > list.length && <li className="py-1.5 text-[11.5px] text-faint">{t("report.more", { count: count - list.length })}</li>}
            </ul>
          </FoldBlock>
        ) : null,
      )}
      {v.notes_total > 0 && (
        <FoldBlock tab={TAB} id="notes" title={t("report.notes")} summary={String(v.notes_total)} className="mb-3">
          <ul>
            {v.notes.map((n, i) => (
              <li key={i} className={rowCls}>
                <span className={`min-w-0 flex-1 truncate text-[13px] ${mask}`}>{n.title || "—"}</span>
                <span className="text-[11px] text-faint">{t(n.created ? "report.noteCreated" : "report.noteEdited")}</span>
              </li>
            ))}
          </ul>
        </FoldBlock>
      )}
      {agenda?.error && <p className="text-[11px] text-faint">{t("report.agendaError", { error: agenda.error })}</p>}
      {forges?.errors.map((e) => <p key={e} className="text-[11px] text-faint">{t("summary.forgeError", { error: e })}</p>)}
    </section>
  );
}
