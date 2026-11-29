import { useState } from "react";
import type { AlertCardData } from "./alertGroups";
import { priorityOf } from "./alertGroups";
import { kindOf, senderName } from "./alerts";
import { summary } from "./AlertStrip";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";

const SHOWN = 4;
const DOT = ["bg-muted", "bg-warn", "bg-danger"];

/** The events of one PR, newest first; the ones a later event settled stay in the list, struck out. */
export default function CardTimeline({ card }: { card: AlertCardData }) {
  const [all, setAll] = useState(false);
  if (card.events.length < 2) return null;
  const rows = all ? card.events : card.events.slice(0, SHOWN);
  const hidden = card.events.length - rows.length;
  return (
    <ul aria-label={t("alert.timeline")} data-timeline className="m-0 grid list-none gap-1 p-0">
      {rows.map((e) => {
        const settled = !card.open.includes(e);
        const who = kindOf(e) === "mention" || e.sender ? senderName(e) : "";
        return (
          <li key={e.id} data-settled={settled || undefined} className={`flex min-w-0 items-center gap-2 text-[11.5px] ${settled ? "text-faint line-through" : "text-fg"}`}>
            <span aria-hidden="true" className={`size-1.5 shrink-0 rounded-full ${DOT[priorityOf(e)]}`} />
            <span className="min-w-0 flex-1 truncate">{[summary(e), who].filter(Boolean).join(" · ")}</span>
            {e.start && <time className="shrink-0 font-mono text-[10.5px] text-faint">{timeAgo(e.start)}</time>}
          </li>
        );
      })}
      {hidden > 0 && (
        <li>
          <button type="button" onClick={() => setAll(true)} className="text-[11px] text-muted hover:text-fg">
            {t("alert.timeline.more", { n: hidden })}
          </button>
        </li>
      )}
    </ul>
  );
}
