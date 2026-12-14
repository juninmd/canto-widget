import { useRef } from "react";
import { t } from "../../i18n";
import { PERIODS, type Period } from "./period";

/** Hoje, semana, mês as a radio group: one Tab stop, the arrows move the choice along with the focus. */
export default function PeriodTabs({
  period,
  onChange,
  onEscape,
  className,
  buttonClass,
}: {
  period: Period;
  onChange: (p: Period) => void;
  onEscape?: () => void;
  className: string;
  /** Classes of one option, told whether it is the chosen one. */
  buttonClass: (active: boolean) => string;
}) {
  const radios = useRef<Partial<Record<Period, HTMLButtonElement | null>>>({});

  function onArrows(e: React.KeyboardEvent) {
    const i = PERIODS.indexOf(period);
    const target = {
      ArrowRight: (i + 1) % PERIODS.length,
      ArrowDown: (i + 1) % PERIODS.length,
      ArrowLeft: (i - 1 + PERIODS.length) % PERIODS.length,
      ArrowUp: (i - 1 + PERIODS.length) % PERIODS.length,
      Home: 0,
      End: PERIODS.length - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    onChange(PERIODS[target]);
    radios.current[PERIODS[target]]?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label={t("report.periodLabel")}
      onKeyDown={(e) => (e.key === "Escape" && onEscape ? onEscape() : onArrows(e))}
      className={className}
    >
      {PERIODS.map((p) => (
        <button
          key={p}
          ref={(el) => {
            radios.current[p] = el;
          }}
          type="button"
          role="radio"
          aria-checked={period === p}
          tabIndex={period === p ? 0 : -1}
          onClick={() => onChange(p)}
          className={buttonClass(period === p)}
        >
          {t(`report.${p}`)}
        </button>
      ))}
    </div>
  );
}
