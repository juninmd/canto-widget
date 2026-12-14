import { useState } from "react";
import type { AgendaItem, Task } from "../../lib/api";
import { type Period } from "./period";
import PeriodTabs from "./PeriodTabs";
import DaySummary from "./DaySummary";
import PeriodReport from "./PeriodReport";

/** The day summary keeps today's live tasks and agenda; week and month load their own data from the period. */
export default function SummaryPanel({
  today,
  tasks,
  agenda,
  onClose,
  onError,
}: {
  today: string;
  tasks: Task[];
  agenda: AgendaItem[];
  onClose: () => void;
  onError: (m: string) => void;
}) {
  const [period, setPeriod] = useState<Period>("day");
  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <PeriodTabs
        period={period}
        onChange={setPeriod}
        onEscape={onClose}
        className="flex shrink-0 gap-1.5"
        buttonClass={(active) =>
          `min-h-7 flex-1 rounded-lg border px-2.5 text-xs ${active ? "border-accent text-fg" : "border-edge text-muted hover:text-fg"}`
        }
      />
      {period === "day" ? (
        <DaySummary day={today} tasks={tasks} agenda={agenda} onClose={onClose} onError={onError} />
      ) : (
        <PeriodReport key={period} period={period} today={today} onClose={onClose} onError={onError} />
      )}
    </div>
  );
}
