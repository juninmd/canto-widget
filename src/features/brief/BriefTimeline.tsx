import type { AgendaItem, Task } from "../../lib/api";
import { t } from "../../i18n";
import { hour } from "../agenda/agenda";
import { axisRange, clock, lanes, meetingSpan, nowPosition, place, taskSpan, type RainRun, type Span } from "./briefModel";

/** Pixels per hour: tall enough for a 30 minute meeting to hold one line of text. */
const HOUR_PX = 52;

type Item = { key: string; span: Span; kind: "meeting" | "task"; label: string; meet?: string; past: boolean };

/** The day as an axis of hours: each meeting as tall as it lasts, timed tasks dashed, rain as a hatched band, and "now". */
export default function BriefTimeline({
  agenda,
  tasks,
  rain,
  now,
  onJoin,
}: {
  agenda: AgendaItem[];
  tasks: Task[];
  rain: RainRun[];
  now: Date;
  onJoin: (url: string) => void;
}) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const items: Item[] = [
    ...agenda.flatMap((e) => {
      const span = meetingSpan(e);
      return span ? [{ key: e.id, span, kind: "meeting" as const, label: `${hour(e)} ${e.title}`, meet: e.meet, past: span.end <= nowMin }] : [];
    }),
    ...tasks.flatMap((task) => {
      const span = taskSpan(task);
      return !task.done && span ? [{ key: task.id, span, kind: "task" as const, label: `${task.hora} ${task.title}`, past: false }] : [];
    }),
  ];
  const range = axisRange(items.map((i) => i.span));
  const cols = lanes(items.map((i) => i.span));
  const hours = Array.from({ length: range.to - range.from + 1 }, (_, i) => range.from + i);
  const nowAt = nowPosition(now, range);

  return (
    <div>
      <p className="mb-1.5 flex gap-4 text-[11px] text-faint">
        <span><i className="mr-1.5 inline-block w-3.5 border-t-[3px] border-accent align-middle" />{t("brief.legend.meeting")}</span>
        <span><i className="mr-1.5 inline-block w-3.5 border-t-[3px] border-dashed border-warn align-middle" />{t("brief.legend.task")}</span>
        {rain.length > 0 && <span><i className="mr-1.5 inline-block w-3.5 border-t-[3px] border-cat-meet align-middle" />{t("brief.legend.rain")}</span>}
      </p>
      <div role="group" aria-label={t("brief.axis")} className="relative ml-11" style={{ height: (range.to - range.from) * HOUR_PX }}>
        {hours.map((h) => (
          <div key={h} className="absolute inset-x-0 border-t border-edge" style={{ top: (h - range.from) * HOUR_PX }}>
            <span className="absolute -left-11 -top-[7px] w-10 bg-panel pr-1 font-mono text-[10.5px] tabular-nums text-faint">{clock(h * 60)}</span>
          </div>
        ))}
        {rain.map((r) => {
          const box = place(r, range);
          return box && (
            <div key={r.start} className="absolute inset-x-0 border-l-2 border-cat-meet" style={{ top: `${box.top}%`, height: `${box.height}%`, backgroundImage: "repeating-linear-gradient(135deg, transparent 0 6px, color-mix(in srgb, var(--color-cat-meet) 16%, transparent) 6px 7px)" }}>
              <span className="absolute right-1 top-0.5 text-[11px] font-semibold text-cat-meet">{t("brief.rainPeak", { pct: r.peak })}</span>
            </div>
          );
        })}
        {items.map((item, i) => {
          const box = place(item.span, range);
          if (!box) return null;
          const { lane, of } = cols[i];
          const style = { top: `${box.top}%`, height: `calc(${box.height}% - 2px)`, left: `${(lane / of) * 100}%`, width: `${100 / of}%` };
          const base = "absolute overflow-hidden border-l-[3px] px-2 py-0.5 text-left text-[12.5px] leading-tight";
          const tone = item.kind === "meeting" ? "border-accent bg-accent/10 font-semibold" : "border-dashed border-warn";
          const body = <span className={`block truncate ${item.past ? "opacity-50" : ""}`}>{item.label}</span>;
          return item.meet ? (
            <button key={item.key} type="button" style={style} className={`${base} ${tone} hover:bg-accent/20`} title={t("brief.join")} onClick={() => onJoin(item.meet!)}>
              {body}
            </button>
          ) : (
            <div key={item.key} style={style} className={`${base} ${tone}`}>
              {body}
            </div>
          );
        })}
        {nowAt !== null && (
          <div aria-hidden="true" className="absolute inset-x-0 z-10 border-t-2 border-danger" style={{ top: `${nowAt}%` }}>
            <span className="absolute -top-2.5 right-0 bg-panel pl-1 font-mono text-[10px] font-bold text-danger">{t("brief.now")}</span>
          </div>
        )}
      </div>
    </div>
  );
}
