import { useCallback, useState } from "react";
import { t } from "../../i18n";
import type { StripSnapshot } from "../../lib/api";
import type { SharedFocus } from "./sharedFocus";
import { pillQueue, type PillView } from "./pillView";

const keyOf = (view: PillView): string => {
  switch (view.kind) {
    case "code":
      return `code:${view.code.value}:${view.code.from}:${view.code.at}`;
    case "shot":
      return `shot:${view.shot.id}`;
    case "meeting":
      return `meeting:${view.event.title}:${view.event.start_ms}:${view.joinable}`;
    case "agent":
      return `agent:${view.notice.state}:${view.notice.project}:${view.notice.who}:${view.notice.count}`;
    case "focus":
      return `focus:${view.focus.title}:${view.focus.flushedAt}`;
    case "bird":
      return `bird:${view.key}`;
    case "music":
      return `music:${view.track.title}:${view.track.artist}`;
    case "calm":
      return "calm";
  }
};

/** Walks the queue of things the pill could show, returning to the start when its contents change or the day opens. */
export function usePillQueue(snap: StripSnapshot | null, focus: SharedFocus | null, now: number, line: string | null = null) {
  const queue = pillQueue(snap, focus, now, line);
  const signature = queue.map(keyOf).join("|");
  const [state, setState] = useState({ signature, index: 0 });
  const total = queue.length;
  const index = state.signature === signature ? state.index % total : 0;
  const view = queue[index];
  const next = useCallback(() => setState({ signature, index: (index + 1) % total }), [signature, index, total]);
  const reset = useCallback(() => setState({ signature, index: 0 }), [signature]);
  return { view, index, total, next, reset };
}

export function PillQueueChip({ index, total, onNext }: { index: number; total: number; onNext: () => void }) {
  if (total <= 1) return null;
  return (
    <button
      type="button"
      data-pill-queue
      onClick={onNext}
      aria-label={t("strip.queueLabel", { i: index + 1, n: total })}
      title={t("strip.queueNext")}
      className="canto-hit mr-1 flex items-center gap-0.5 rounded-full border border-edge px-2 py-0.5 text-[10px] font-semibold text-muted hover:text-fg"
    >
      <span className="tnum">{index + 1}/{total}</span>
      <span aria-hidden>›</span>
    </button>
  );
}
