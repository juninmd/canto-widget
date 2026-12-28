import { useState } from "react";
import { emit } from "@tauri-apps/api/event";
import { CheckIcon, CopyIcon } from "../../components/Icons";
import { api, type WidgetItem } from "../../lib/api";
import { t } from "../../i18n";
import { TASKS_CHANGED_EVENT } from "../alerts/alertEvents";
import SystemSpark from "../system/SystemSpark";
import { ITEM_ICONS } from "./widgetIcons";
import { openAgents, openTab } from "./widgetActions";
import type { RowData, Tone } from "./widgetRows";

export const TONE: Record<Tone, string> = { "": "text-muted", ok: "text-ok", warn: "text-warn", danger: "text-danger" };
const ACTION = "canto-hit shrink-0 rounded-md bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-on-accent";
const DONE_MS = 1500;

type Props = { item: WidgetItem; data: RowData; privacy: boolean };

/** One line: what it is on the left, the text, and the number or the action on the right. */
export default function WidgetRow({ item, data, privacy }: Props) {
  // Kept until a reading without the task arrives, so the line doesn't blink back.
  const [done, setDone] = useState(false);
  const blur = privacy && data.names ? "blur-sm select-none" : "";
  const go = () => (data.url ? void api.openLink(data.url).catch(() => {}) : data.tab && openTab(data.tab));

  const complete = async () => {
    if (!data.task || done) return;
    setDone(true);
    try {
      await api.taskComplete(data.task);
      await emit(TASKS_CHANGED_EVENT);
    } catch {
      setDone(false);
    }
  };
  const copy = async () => {
    if (!data.clip) return;
    await api.clipCopy(data.clip).then(() => setDone(true), () => {});
    setTimeout(() => setDone(false), DONE_MS);
  };

  return (
    <li className="flex min-h-[28px] items-center gap-2 rounded-md px-1.5 text-xs hover:bg-fg/5">
      {data.task ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          aria-label={t("widgets.complete", { title: data.text })}
          onClick={() => void complete()}
          className={`canto-hit grid h-4 w-9 shrink-0 place-items-center ${done ? "text-on-accent" : "text-transparent"}`}
        >
          <span className={`grid h-4 w-4 place-items-center rounded border ${done ? "border-accent bg-accent" : "border-line"}`}>
            <CheckIcon />
          </span>
        </button>
      ) : (
        <span className="tnum grid w-9 shrink-0 place-items-center truncate text-[11px] text-muted">{data.lead ?? ITEM_ICONS[item]}</span>
      )}
      <button type="button" onClick={go} title={blur ? undefined : [data.text, data.sub].filter(Boolean).join(" · ")} className={`min-w-0 flex-1 truncate py-1 text-left text-fg ${blur} ${done && data.task ? "text-muted line-through" : ""}`}>
        {data.text}
        {data.sub && <span className="ml-1.5 text-[11px] text-muted">{data.sub}</span>}
      </button>
      {data.spark && data.spark.values.length > 1 && (
        <span className="w-16 shrink-0">
          <SystemSpark values={data.spark.values} max={data.spark.max} height={18} />
        </span>
      )}
      {data.meter !== undefined && (
        <span aria-hidden className="h-1.5 w-12 shrink-0 overflow-hidden rounded-full bg-edge">
          <span className={`block h-full rounded-full ${data.tone === "danger" ? "bg-danger" : data.tone === "warn" ? "bg-warn" : "bg-accent"}`} style={{ width: `${Math.min(100, data.meter)}%` }} />
        </span>
      )}
      {data.act === "join" && (
        <button type="button" onClick={() => void api.stripJoin()} className={ACTION}>
          {t("strip.join")}
        </button>
      )}
      {data.act === "agents" && (
        <button type="button" onClick={openAgents} className={ACTION}>
          {t("strip.agents.see")}
        </button>
      )}
      {data.clip && (
        <button type="button" onClick={() => void copy()} aria-label={t(done ? "widgets.copied" : "widgets.copy")} title={t("widgets.copy")} className={`canto-hit grid h-6 w-6 shrink-0 place-items-center rounded-md hover:bg-fg/10 ${done ? "text-ok" : "text-muted"}`}>
          {done ? <CheckIcon /> : <CopyIcon />}
        </button>
      )}
      {data.end && <span className={`tnum max-w-[96px] shrink-0 truncate text-[11px] font-medium ${data.tone ? TONE[data.tone] : "text-muted"}`}>{data.end}</span>}
    </li>
  );
}
