import { t } from "../../i18n";
import { secsLabel } from "./activity";
import { ChevronIcon, LockIcon } from "../../components/Icons";
import ActivityMenu from "./ActivityMenu";
import { RefreshIcon } from "./RefreshIcon";
import Spinner from "../../components/Spinner";

export type Period = "today" | "week";
/** One column of the day strip, oldest first. */
export type StripDay = { weekday: string; num: string; secs: number; label: string; today: boolean; selected: boolean; onPick: () => void };

const ICON_BUTTON = "canto-hit grid h-[28px] w-[28px] place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg active:bg-active disabled:opacity-30 disabled:hover:bg-transparent";

/** Stays on top while the tab scrolls: the period switch, the day stepper, the goal chip, refresh and the actions menu. */
export default function ActivityBar({ period, onPeriod, dayLabel, days, canPrev, canNext, onPrev, onNext, onCopy, onRefresh, onGoal, goalMin, showGoal, loading }: {
  period: Period;
  onPeriod: (p: Period) => void;
  dayLabel: string;
  /** The seven days as a strip of columns with each day's active time as a bar. */
  days: StripDay[];
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onCopy: () => void;
  onRefresh: () => void;
  onGoal: () => void;
  goalMin: number;
  /** The editor lives in the day view, which an empty day does not render. */
  showGoal: boolean;
  loading: boolean;
}) {
  const day = period === "today";
  const most = Math.max(1, ...days.map((d) => d.secs));
  return (
    <div className="sticky top-0 z-10 -mx-1 flex flex-col gap-2 border-b border-edge bg-panel px-1 pb-2 pt-1">
      <div className="flex items-center gap-x-2">
        <div role="group" aria-label={t("activity.periodLabel")} className="flex gap-3 text-xs">
          {(["today", "week"] as const).map((p) => (
            <button key={p} type="button" aria-pressed={period === p} onClick={() => onPeriod(p)} className={`canto-hit min-h-[28px] border-b-2 px-0.5 ${period === p ? "border-accent font-semibold text-fg" : "border-transparent text-muted hover:text-fg"}`}>
              {t(p === "today" ? "activity.day" : "activity.week")}
            </button>
          ))}
        </div>
        {day && <span className="truncate text-xs font-semibold text-accent-text">{dayLabel}</span>}
        <div className="ml-auto flex items-center gap-0.5">
          {day && showGoal && (
            <button type="button" onClick={onGoal} className="canto-hit mx-1 min-h-[24px] rounded-sm border border-edge px-2 text-[11px] text-muted hover:bg-hover hover:text-fg active:bg-active">
              {goalMin === 0 ? t("activity.goalChipSet") : t("activity.goalChip", { goal: secsLabel(goalMin * 60) })}
            </button>
          )}
          <span role="img" aria-label={t("activity.privacy")} title={t("activity.privacyHint")} className="grid h-[28px] w-[28px] place-items-center text-accent-text @max-[380px]:hidden">
            <LockIcon />
          </span>
          <button type="button" aria-label={t("common.refresh")} aria-busy={loading} disabled={loading} onClick={onRefresh} className={ICON_BUTTON}>
            {loading ? <Spinner /> : <RefreshIcon />}
          </button>
          <ActivityMenu day={day} onCopy={onCopy} onRefresh={onRefresh} onGoal={onGoal} />
        </div>
      </div>
      {day && (
        <div className="flex items-stretch gap-1">
          <button type="button" aria-label={t("activity.prevDay")} disabled={!canPrev} onClick={onPrev} className={`${ICON_BUTTON} self-center`}>
            <ChevronIcon dir="left" />
          </button>
          {/* Each column is a day: weekday, date and a bar as tall as that day's active time, so the week reads at a glance. */}
          <div className="grid min-w-0 flex-1 gap-1" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(0, 1fr))` }}>
            {days.map((d) => (
              <button
                key={d.label}
                type="button"
                aria-pressed={d.selected}
                aria-label={`${d.label}, ${secsLabel(d.secs)}`}
                onClick={d.onPick}
                className={`canto-hit group flex flex-col items-center gap-0.5 border-b-2 pb-1 pt-0.5 transition-colors ${d.selected ? "border-accent" : "border-transparent hover:bg-hover"}`}
              >
                <span className={`text-[9.5px] font-semibold uppercase tracking-[0.1em] ${d.selected ? "text-accent-text" : "text-faint"}`}>{d.weekday}</span>
                <span className={`text-[15px] font-semibold leading-none tabular-nums ${d.selected ? "text-fg" : d.today ? "text-accent-text" : "text-muted group-hover:text-fg"}`}>{d.num}</span>
                <span aria-hidden="true" className="mt-0.5 flex h-[18px] w-full items-end justify-center">
                  <i className={`block w-[60%] rounded-[1px] ${d.selected ? "bg-accent" : "bg-line/60"}`} style={{ height: d.secs > 0 ? Math.max(2, Math.round((d.secs / most) * 18)) : 1 }} />
                </span>
              </button>
            ))}
          </div>
          <button type="button" aria-label={t("activity.nextDay")} disabled={!canNext} onClick={onNext} className={`${ICON_BUTTON} self-center`}>
            <ChevronIcon dir="right" />
          </button>
        </div>
      )}
    </div>
  );
}
