import { t } from "../../i18n";
import { CalendarIcon, ChevronIcon } from "../../components/Icons";
import type { DayStat } from "./plannerView";
import { dayNumber, longDayLabel, weekLabel, weekdayLabel } from "./plannerView";

type Props = {
  days: string[];
  selected: string;
  today: string;
  stats: Record<string, DayStat>;
  events: Record<string, number>;
  onSelect: (day: string) => void;
  onWeek: (delta: -1 | 1) => void;
  onToday: () => void;
};

const NAV =
  "canto-hit grid size-7 shrink-0 place-items-center rounded-lg border border-edge bg-ink/40 text-muted transition-colors hover:border-line/70 hover:bg-hover/60 hover:text-fg active:bg-active";

/** Seven-day strip: each day shows its task count, pending badge and agenda-event marker. */
export default function WeekStrip({ days, selected, today, stats, events, onSelect, onWeek, onToday }: Props) {
  return (
    <section aria-label={t("planner.tab")} className="flex flex-col gap-2 rounded-xl border border-edge bg-ink/40 p-2">
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={t("planner.prevWeek")} title={t("planner.prevWeek")} onClick={() => onWeek(-1)} className={NAV}>
          <ChevronIcon dir="left" />
        </button>
        <p className="min-w-0 flex-1 truncate text-center text-[11.5px] font-semibold text-fg">{weekLabel(days)}</p>
        <button
          type="button"
          onClick={onToday}
          aria-pressed={selected === today}
          className={`canto-hit min-h-[28px] shrink-0 rounded-lg border px-2 text-[11px] font-medium transition-colors ${
            selected === today
              ? "border-accent/70 bg-accent/12 text-accent-text"
              : "border-edge bg-ink/40 text-muted hover:border-line/70 hover:bg-hover/60 hover:text-fg"
          }`}
        >
          {t("planner.today")}
        </button>
        <button type="button" aria-label={t("planner.nextWeek")} title={t("planner.nextWeek")} onClick={() => onWeek(1)} className={NAV}>
          <ChevronIcon dir="right" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const stat = stats[day] ?? { total: 0, open: 0, done: 0 };
          const eventCount = events[day] ?? 0;
          const active = day === selected;
          const label = longDayLabel(day);
          return (
            <button
              key={day}
              type="button"
              data-planner-day={day}
              data-planner-total={stat.total}
              data-planner-open={stat.open}
              data-planner-events={eventCount}
              aria-pressed={active}
              aria-label={t("planner.dayAria", { date: label, total: stat.total, open: stat.open, events: eventCount })}
              onClick={() => onSelect(day)}
              className={`flex min-h-[72px] min-w-0 flex-col items-center gap-0.5 rounded-xl border px-1 py-1.5 transition-colors ${
                active
                  ? "border-accent/70 bg-accent/12 text-fg"
                  : "border-edge bg-panel/40 text-muted hover:border-line/70 hover:bg-hover/60 hover:text-fg"
              }`}
            >
              <span className="max-w-full truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-faint">{weekdayLabel(day)}</span>
              <span
                className={`grid size-6 place-items-center rounded-full text-xs font-semibold tabular-nums ${
                  day === today ? "bg-accent text-on-accent" : active ? "bg-accent/20 text-accent-text" : "text-fg"
                }`}
              >
                {dayNumber(day)}
              </span>
              <span className="flex min-h-[16px] items-center gap-1">
                {stat.total > 0 && (
                  <span className="rounded-md bg-ink/60 px-1 text-[10px] font-medium tabular-nums text-muted" title={t("planner.tasksHeading", { date: label })}>
                    {stat.total}
                  </span>
                )}
                {stat.open > 0 && (
                  <span
                    className="rounded-md border border-warn/40 bg-warn/15 px-1 text-[10px] font-semibold tabular-nums text-warn"
                    title={t("planner.pending", { n: stat.open })}
                  >
                    {stat.open}
                  </span>
                )}
              </span>
              <span className={`flex min-h-[14px] items-center gap-0.5 text-[10px] tabular-nums ${eventCount > 0 ? "text-accent-text" : "text-transparent"}`}>
                {eventCount > 0 && (
                  <>
                    <span aria-hidden="true" className="[&>svg]:size-3">
                      <CalendarIcon />
                    </span>
                    {eventCount}
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
