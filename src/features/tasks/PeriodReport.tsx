import { t } from "../../i18n";
import { useMemo } from "react";
import { MOD_KEY } from "../../lib/platform";
import { useCopied } from "../../lib/useCopied";
import { EMPTY_PERIOD, usePeriodData } from "./usePeriodData";
import { periodSummary } from "./periodSummary";

/** Week or month report: vault, agenda and forges load independently, and a missing one only leaves its part out. */
export default function PeriodReport({
  period,
  today,
  onClose,
  onError,
}: {
  period: "week" | "month";
  today: string;
  onClose: () => void;
  onError: (m: string) => void;
}) {
  const { bounds, vault, agenda, forges } = usePeriodData(period, today, onError);
  const [copied, flash] = useCopied();
  const text = useMemo(
    () => periodSummary(period, bounds, { vault: vault ?? EMPTY_PERIOD, agenda: agenda?.items ?? [], forges }),
    [period, bounds, vault, agenda, forges],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      flash("text");
    } catch {
      onError(t("summary.copyFailed", { mod: MOD_KEY }));
    }
  }

  return (
    <section
      aria-label={t("report.heading")}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="flex min-h-0 flex-1 flex-col gap-2 motion-safe:animate-aba"
    >
      <pre className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap rounded-lg border border-edge bg-ink/60 p-2 font-sans text-xs text-fg select-text">
        {text}
      </pre>
      {(!vault || !agenda || !forges) && (
        <p role="status" className="text-[11px] text-faint">
          {t("report.loading")}
        </p>
      )}
      {agenda?.error && <p className="text-[11px] text-faint">{t("report.agendaError", { error: agenda.error })}</p>}
      {forges?.errors.map((e) => (
        <p key={e} className="text-[11px] text-faint">
          {t("summary.forgeError", { error: e })}
        </p>
      ))}
      <div className="flex shrink-0 gap-2">
        <button
          type="button"
          onClick={() => void copy()}
          className="flex-1 rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-on-accent"
        >
          {copied ? t("summary.copied") : t("report.copy")}
        </button>
        <button type="button" onClick={onClose} title="Esc" className="rounded-lg bg-edge px-3 py-1.5 text-sm text-fg">
          {t("summary.back")}
        </button>
      </div>
    </section>
  );
}
