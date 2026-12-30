import { Fragment } from "react";
import type { AgendaItem } from "../../lib/api";
import { LOCALE, t } from "../../i18n";
import Skeleton from "../../components/Skeleton";
import { hour } from "./agenda";
import { dayNumber, eventTimeOn, eventsByDay, longDayLabel, weekDays, weekdayLabel } from "../planner/plannerView";

type Props = {
  weekStart: string;
  today: string;
  /** The day picked in Hoje, kept as the pressed column while browsing the week. */
  selected: string;
  now: Date;
  items: AgendaItem[];
  loading?: boolean;
  privacy?: boolean;
  onPickDay: (day: string) => void;
  onOpenEvent: (id: string, day: string) => void;
};

const CHIP = "block w-full min-w-0 rounded-md border-l-2 bg-ink/60 px-1 py-0.5 text-left transition-colors hover:bg-hover";

function EventChip({ item, day, privacy, onOpen }: { item: AgendaItem; day: string; privacy: boolean; onOpen: () => void }) {
  const mask = privacy ? "blur-sm select-none" : "";
  const when = eventTimeOn(item, day) ?? hour(item);
  const label = privacy ? when : `${when} ${item.title}`;
  const tone = item.response === "declined" ? "border-l-line opacity-55" : item.meet ? "border-l-cat-meet" : "border-l-accent";
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        title={privacy ? undefined : item.title}
        aria-label={label}
        className={`${CHIP} ${tone}`}
      >
        <span className="block truncate font-mono text-[9px] tabular-nums text-muted">{when}</span>
        <span className={`line-clamp-3 break-words block text-[10px] font-medium leading-tight text-fg ${mask} ${item.response === "declined" ? "line-through" : ""}`}>
          {item.title}
        </span>
        {item.location && <span className={`block truncate text-[9px] leading-tight text-faint ${mask}`}>{item.location}</span>}
        {item.meet && <span className="mt-0.5 inline-block rounded bg-accent/15 px-1 text-[8px] font-semibold uppercase tracking-wide text-accent-text">Meet</span>}
      </button>
    </li>
  );
}

/** Seven day columns from Monday to Sunday: all-day chips first, timed events in order, and the now line on today. */
export default function AgendaWeek({ weekStart, today, selected, now, items, loading = false, privacy = false, onPickDay, onOpenEvent }: Props) {
  const byDay = eventsByDay(items);
  const nowMs = now.getTime();
  const nowTime = now.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
  if (loading && items.length === 0) return <Skeleton label={t("agenda.loading")} />;
  return (
    <div className="-mx-1 overflow-x-auto px-1 pb-1">
      <section aria-label={t("agenda.view.week")} className="grid min-w-[620px] grid-cols-7 gap-1">
        {weekDays(weekStart).map((day) => {
        const events = byDay[day] ?? [];
        const allDay = events.filter((e) => e.all_day);
        const timed = events.filter((e) => !e.all_day);
        const isToday = day === today;
        const nextAt = isToday ? timed.findIndex((e) => Date.parse(e.start) > nowMs) : -1;
        const nowLine = (
          <li aria-label={`${t("plan.nowLine")} ${nowTime}`} className="flex items-center gap-0.5">
            <span className="h-0.5 flex-1 rounded-full bg-danger" />
            <span className="font-mono text-[8px] font-bold tabular-nums text-danger">{nowTime}</span>
          </li>
        );
        return (
          <div
            key={day}
            data-week-column={day}
            className={`flex min-w-0 flex-col gap-1 rounded-xl border p-1 ${isToday ? "border-accent/50 bg-accent/5" : "border-edge bg-ink/30"}`}
          >
            <button
              type="button"
              data-week-day={day}
              aria-pressed={day === selected}
              aria-label={events.length > 0 ? `${longDayLabel(day)} · ${events.length}` : longDayLabel(day)}
              onClick={() => onPickDay(day)}
              className={`flex min-w-0 flex-col items-center gap-0.5 rounded-lg border px-0.5 py-0.5 transition-colors ${
                isToday ? "border-accent/60 bg-accent/10" : "border-transparent hover:border-edge hover:bg-hover/60"
              }`}
            >
              <span className="max-w-full truncate text-[9px] font-semibold uppercase tracking-[0.04em] text-faint">{weekdayLabel(day)}</span>
              <span className={`grid size-5 place-items-center rounded-full text-[11px] font-semibold tabular-nums ${isToday ? "bg-accent text-on-accent" : "text-fg"}`}>
                {dayNumber(day)}
              </span>
              {events.length > 0 && <span className="text-[8px] font-medium tabular-nums text-muted">{events.length}</span>}
            </button>
            <ul aria-label={t("planner.events")} className="flex min-h-[120px] min-w-0 flex-col gap-1">
              {allDay.map((item) => (
                <li key={`${item.id}-all`}>
                  <button
                    type="button"
                    onClick={() => onOpenEvent(item.id, day)}
                    title={privacy ? undefined : item.title}
                    aria-label={privacy ? t("agenda.allDay") : `${t("agenda.allDay")} ${item.title}`}
                    className={`${CHIP} border-l-cat-meet bg-cat-meet/15`}
                  >
                    <span className={`line-clamp-3 break-words block text-[10px] font-semibold leading-tight text-fg ${privacy ? "blur-sm select-none" : ""}`}>{item.title}</span>
                  </button>
                </li>
              ))}
              {timed.map((item, i) => (
                <Fragment key={`${item.id}-${i}`}>
                  {i === nextAt && nowLine}
                  <EventChip item={item} day={day} privacy={privacy} onOpen={() => onOpenEvent(item.id, day)} />
                </Fragment>
              ))}
              {isToday && nextAt === -1 && nowLine}
            </ul>
          </div>
        );
        })}
      </section>
    </div>
  );
}
