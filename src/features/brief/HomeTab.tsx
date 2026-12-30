import { useState } from "react";
import { t } from "../../i18n";
import { MOD_KEY } from "../../lib/platform";
import { useCopied } from "../../lib/useCopied";
import { api, type AgendaItem } from "../../lib/api";
import { periodBounds, type Period } from "../tasks/period";
import PeriodTabs from "../tasks/PeriodTabs";
import { copyDaySummary } from "../tasks/copySummary";
import { periodSummary } from "../tasks/periodSummary";
import DayBrief from "./DayBrief";
import PeriodBrief from "./PeriodBrief";

/** Home: the day's brief, or the week's and month's in the same layout, with the original "copiar resumo" next to it. */
export default function HomeTab({
  today,
  agenda,
  privacy = false,
  onError,
  onTasksChanged,
}: {
  today: string;
  agenda: AgendaItem[];
  privacy?: boolean;
  onError: (message: string) => void;
  onTasksChanged: () => void;
}) {
  const [period, setPeriod] = useState<Period>("day");
  const [copied, flash] = useCopied();

  // The text comes from the same builders the Tarefas panel uses: today's plain list, markdown for a week or month.
  async function copy() {
    try {
      if (period === "day") await copyDaySummary(today, agenda);
      else await copyPeriod(period, today);
      flash("text");
    } catch {
      onError(t("summary.copyFailed", { mod: MOD_KEY }));
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <PeriodTabs
        period={period}
        onChange={setPeriod}
        className="flex shrink-0 gap-5 border-b border-edge"
        buttonClass={(active) =>
          `-mb-px border-b-2 pb-1.5 text-[12.5px] ${active ? "border-accent font-bold text-fg" : "border-transparent text-muted hover:text-fg"}`
        }
      />
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {period === "day" ? (
          <DayBrief day={today} agenda={agenda} privacy={privacy} onError={onError} onChanged={onTasksChanged} />
        ) : (
          <PeriodBrief key={period} period={period} today={today} privacy={privacy} onError={onError} />
        )}
      </div>
      <div className="flex shrink-0 items-center gap-3 border-t border-edge pt-3">
        <button type="button" onClick={() => void copy()} className="rounded-md bg-accent px-3.5 py-1.5 text-[12.5px] font-semibold text-on-accent">
          {copied ? t("summary.copied") : period === "day" ? t("summary.copy") : t("report.copy")}
        </button>
      </div>
    </div>
  );
}

async function copyPeriod(period: "week" | "month", today: string): Promise<void> {
  const bounds = periodBounds(period, today);
  const [vault, items, forges] = await Promise.all([
    api.reportVault(bounds.fromDay, bounds.toDay, bounds.fromMs, bounds.toMs),
    api.reportAgenda(bounds.fromMs, bounds.toMs).catch(() => []),
    api.forgesActivityBetween(bounds.fromMs, bounds.toMs).catch(() => null),
  ]);
  await navigator.clipboard.writeText(periodSummary(period, bounds, { vault, agenda: items ?? [], forges }));
}
