import type { ReactNode } from "react";
import { t } from "../../i18n";
import type { GmailSummary, MarketQuote, Task, WeatherView } from "../../lib/api";
import type { ForgeItem } from "../forge/forgeTypes";
import { conditionKey, degrees, uvKey } from "../weather/weather";
import { direction, formatPrice, moveTone, quoteLabel, signedPercent } from "../market/market";
import { duration } from "../tasks/summary";
import { minutesOf } from "../tasks/focus";
import { clock, type RainRun } from "./briefModel";

const rowCls = "flex items-baseline gap-2 border-b border-edge py-1.5 last:border-b-0";

/** A number with its label and a rule on the left, no box: the flat counterpart of a stat tile. */
export function Stat({ n, label, danger }: { n: number | string; label: string; danger?: boolean }) {
  return (
    <div className="border-l-2 border-edge pl-2.5">
      <b className={`block text-[22px] font-bold leading-none tracking-tight tabular-nums ${danger ? "text-danger" : "text-fg"}`}>{n}</b>
      <span className="mt-1 block text-[10.5px] uppercase tracking-wider text-muted">{label}</span>
    </div>
  );
}

export function TaskList({ tasks, privacy = false, onToggle }: { tasks: Task[]; privacy?: boolean; onToggle: (task: Task) => void }) {
  const mask = privacy ? "blur-sm select-none" : "";
  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id} className={rowCls}>
          <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2">
            <input type="checkbox" checked={task.done} onChange={() => onToggle(task)} className="canto-box mt-0.5" />
            <span className={`min-w-0 flex-1 text-[13px] ${task.done ? "text-faint line-through" : "text-fg"}`}>
              <span className={mask}>{task.title}</span>
              {task.hora && <span className="block text-[11px] text-faint">{task.hora}</span>}
            </span>
          </label>
          {task.priority === "high" && !task.done && <span className="text-[10.5px] font-bold uppercase tracking-wider text-danger">{t("brief.priority.high")}</span>}
        </li>
      ))}
    </ul>
  );
}

export function WeatherBlock({ view, rain, day }: { view: WeatherView; rain: RainRun[]; day: string }) {
  const f = view.forecast;
  if (!f) return null;
  const today = f.days.find((d) => d.date === day) ?? f.days[0];
  const rainFrom = rain[0];
  return (
    <div>
      <div className="flex items-end gap-4">
        <span className="text-[38px] font-bold leading-none tracking-tighter tabular-nums">{degrees(f.now.temp)}°</span>
        <span className="pb-0.5 text-[12.5px] text-muted">
          {view.place?.city}
          <br />
          {t(conditionKey(f.now.condition))}
          {today && <span className="text-faint"> · {t("brief.range", { min: degrees(today.min), max: degrees(today.max) })}</span>}
        </span>
      </div>
      <p className="mt-2 text-[12.5px] text-muted">
        {rainFrom ? t("brief.rainFrom", { time: clock(rainFrom.start), pct: rainFrom.peak }) : t("brief.noRain")}
        {today && today.uv >= 6 && ` · ${t("brief.uv", { uv: Math.round(today.uv), level: t(uvKey(today.uv)) })}`}
      </p>
    </div>
  );
}

function Counts({ cells }: { cells: [number, string][] }) {
  return (
    <div className="mb-1 grid grid-cols-3">
      {cells.map(([n, label]) => (
        <Stat key={label} n={n} label={label} />
      ))}
    </div>
  );
}

export function CodeBlock({ reviews, mine, mentions, failing, privacy = false }: { reviews: ForgeItem[]; mine: number; mentions: number; failing: ForgeItem[]; privacy?: boolean }) {
  const mask = privacy ? "blur-sm select-none" : "";
  return (
    <div>
      <Counts cells={[[reviews.length, t("brief.code.reviews")], [mine, t("brief.code.mine")], [mentions, t("brief.code.mentions")]]} />
      <ul>
        {failing.map((i) => (
          <li key={i.url} className={rowCls}>
            <span className={`min-w-0 flex-1 truncate text-[13px] font-medium ${mask}`}>{i.reference} {i.title}</span>
            <span className="text-[10.5px] font-bold uppercase tracking-wider text-danger">{t("brief.code.ci")}</span>
          </li>
        ))}
        {reviews.slice(0, 3).map((i) => (
          <li key={i.url} className={rowCls}>
            <span className={`min-w-0 flex-1 truncate text-[13px] ${mask}`}>{i.reference} {i.title}</span>
            <span className={`text-[11px] text-faint ${mask}`}>{i.author}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MailBlock({ mail, privacy = false }: { mail: GmailSummary; privacy?: boolean }) {
  const mask = privacy ? "blur-sm select-none" : "";
  return (
    <div>
      <Counts cells={[[mail.unread, t("brief.mail.unread")], [mail.important.length, t("brief.mail.important")], [mail.important.filter((m) => m.starred).length, t("brief.mail.starred")]]} />
      <ul>
        {mail.important.slice(0, 2).map((m) => (
          <li key={m.id} className={rowCls}>
            <span className={`min-w-0 flex-1 truncate text-[13px] ${mask}`}><b className="font-semibold">{m.from}</b> · {m.subject}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MarketBlock({ quotes }: { quotes: MarketQuote[] }) {
  return (
    <div className="flex gap-6">
      {quotes.map((q) => (
        <div key={q.symbol}>
          <span className="block text-[11px] text-faint">{quoteLabel(q.symbol)}</span>
          <b className="block text-[15px] tabular-nums">{formatPrice(q, q.price)}</b>
          <span className={`text-[11px] tabular-nums ${moveTone(direction(q.change))}`}>{signedPercent(q.change)}%</span>
        </div>
      ))}
    </div>
  );
}

export function YesterdayBlock({ tasks }: { tasks: Task[] }) {
  const done = tasks.filter((task) => task.done).length;
  const focused = minutesOf(tasks.reduce((sum, task) => sum + (task.tracked_secs ?? 0), 0));
  const parts: ReactNode[] = [];
  if (done > 0) parts.push(t("brief.yesterday.done", { n: done }));
  if (focused > 0) parts.push(t("brief.yesterday.focus", { time: duration(focused) }));
  return <p className="text-[12.5px] text-muted">{parts.join(" · ")}</p>;
}
