import { t } from "../../i18n";
import { WORKDAYS, isEveryDay, isWorkdays, weekdayName } from "./routineModel";

type Props = { days: number[]; monthDay: number | null; onChange: (days: number[], monthDay: number | null) => void };

const EVERY = [0, 1, 2, 3, 4, 5, 6];
/** Monday first, as the planner shows the week. */
const ORDER = [1, 2, 3, 4, 5, 6, 0];
const PRESET = "canto-hit rounded-md px-1.5 text-[11.5px] aria-pressed:bg-accent/15 aria-pressed:font-semibold aria-pressed:text-accent-text text-muted hover:text-fg";

/** Seven switches, with the usual sets one click away and "once a month" as the exception. */
export default function DayPicker({ days, monthDay, onChange }: Props) {
  const weekly = monthDay === null;
  const toggle = (d: number) => onChange(days.includes(d) ? days.filter((x) => x !== d) : [...days, d].sort(), null);
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={t("routines.form.days")} className="grid grid-cols-7 gap-1.5">
        {ORDER.map((d) => (
          <button
            key={d}
            type="button"
            aria-pressed={weekly && days.includes(d)}
            aria-label={weekdayName(d, "long")}
            title={weekdayName(d, "long")}
            onClick={() => toggle(d)}
            className="min-h-9 rounded-lg border border-edge text-xs font-semibold text-muted hover:border-line aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent"
          >
            {weekdayName(d, "short").slice(0, 3)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <button type="button" aria-pressed={weekly && isEveryDay(days)} onClick={() => onChange(EVERY, null)} className={PRESET}>{t("repeat.daily")}</button>
        <button type="button" aria-pressed={weekly && isWorkdays(days)} onClick={() => onChange(WORKDAYS, null)} className={PRESET}>{t("repeat.weekdays")}</button>
        <button type="button" aria-pressed={!weekly} onClick={() => onChange(days, monthDay ?? 1)} className={PRESET}>{t("repeat.monthly")}</button>
        {monthDay !== null && (
          <label className="flex items-center gap-1.5 text-[11.5px] text-muted">
            {t("repeat.day")}
            <input type="number" min={1} max={31} value={monthDay} onChange={(e) => onChange(days, Math.min(31, Math.max(1, Number(e.target.value) || 1)))} className="canto-field w-14 !rounded-md px-1.5 py-0.5" />
          </label>
        )}
      </div>
    </div>
  );
}
