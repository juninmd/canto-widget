import { t } from "../../i18n";
import { ChevronIcon } from "../../components/Icons";
import { addDays, mondayOf, weekDays, weekLabel } from "../planner/plannerView";

const BTN = "canto-hit grid h-[28px] w-[28px] shrink-0 place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg active:bg-active";

/** The week's arrows and label; stepping keeps the selected weekday, so returning to the current week lands on today unpinned. */
export default function AgendaWeekBar({ day, today, onPick }: { day: string; today: string; onPick: (day: string) => void }) {
  const current = day === today;
  const weekStart = mondayOf(day);
  return (
    <>
      <button type="button" aria-label={t("planner.prevWeek")} title="[" onClick={() => onPick(addDays(day, -7))} className={BTN}>
        <ChevronIcon dir="left" />
      </button>
      <span aria-live="polite" className="min-w-0 truncate px-1 text-[11px] font-semibold text-fg">
        {weekLabel(weekDays(weekStart))}
      </span>
      <button type="button" aria-label={t("planner.nextWeek")} title="]" onClick={() => onPick(addDays(day, 7))} className={BTN}>
        <ChevronIcon dir="right" />
      </button>
      {!current && (
        <button type="button" title="H" onClick={() => onPick(today)} className="canto-hit min-h-[28px] shrink-0 rounded-lg px-1.5 text-xs text-accent-text hover:bg-hover active:bg-active">
          {t("planner.today")}
        </button>
      )}
    </>
  );
}
