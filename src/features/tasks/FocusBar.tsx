import { useEffect, useRef } from "react";
import { t } from "../../i18n";
import { api, errText } from "../../lib/api";
import { clock, focusStore, isOver } from "./focus";
import { readNudge } from "./focusNudge";
import { blocksToday, cycleStore, readCycle, useRest } from "./focusCycle";
import { useRunning, useTick } from "./useFocus";
import { useToast } from "../../lib/toast";

/** Pinned under every tab while a task is in focus: the clock, the estimate, pause and done. */
export default function FocusBar({ onDone, onError }: { onDone: () => void; onError: (m: string) => void }) {
  const run = useRunning();
  const notify = useToast();
  // A double-click on "Concluir" would complete the task and reload the list twice.
  const finishing = useRef(false);
  const endingBlock = useRef(false);
  const rest = useRest();
  const now = useTick(run !== null || rest !== null);
  const cfg = readCycle();
  const secs = run ? focusStore.totalSecs() : 0;
  const over = run !== null && isOver(secs, run.estimateMin);

  // A block is over: save the time, start the break and say so. The timer stops by itself, so no time is counted in the break.
  useEffect(() => {
    if (!run || !cfg.on || endingBlock.current) return;
    if (cycleStore.blockSecs(run.id, focusStore.totalSecs()) < cfg.blockMin * 60) return;
    endingBlock.current = true;
    const task = { id: run.id, title: run.title, estimateMin: run.estimateMin, trackedSecs: focusStore.totalSecs() };
    void focusStore
      .stop()
      .then(() => {
        if (focusStore.get() !== null) return;
        const b = cycleStore.finishBlock(task, cfg);
        notify({ message: t(b.long ? "focus.cycle.blockDoneLong" : "focus.cycle.blockDone", { min: cfg.blockMin, rest: b.minutes, title: task.title }) });
      })
      .finally(() => {
        endingBlock.current = false;
      });
  }, [now, run, cfg, notify]);

  useEffect(() => {
    if (!rest || rest.over || now < rest.until) return;
    cycleStore.markOver();
    notify({ message: t("focus.cycle.restOver", { title: rest.task.title }) });
  }, [now, rest, notify]);

  useEffect(() => {
    if (!run || !over || run.nudged) return;
    focusStore.markNudged();
    if (readNudge()) notify({ message: t("focus.overNudge", { title: run.title }) });
  }, [run, over, notify]);

  if (!run && rest) {
    const left = Math.max(0, Math.ceil((rest.until - now) / 1000));
    return (
      <section aria-label={t("focus.cycle.restLabel")} className="shrink-0 border-t border-edge bg-ink/60">
        <div className="flex items-center gap-2 px-3 py-1.5 text-xs">
          <span className="shrink-0 rounded-full border border-warn px-1.5 text-[10px] text-warn">{t(rest.long ? "focus.cycle.restLongBadge" : "focus.cycle.restBadge")}</span>
          <span className="min-w-0 flex-1 truncate text-fg">{rest.task.title}</span>
          <span className="shrink-0 font-mono tabular-nums text-warn" role="timer">{left > 0 ? clock(left) : t("focus.cycle.over")}</span>
          <button type="button" onClick={() => { cycleStore.endRest(); void focusStore.start(rest.task); }} className="min-h-[24px] shrink-0 rounded border border-line px-2 hover:text-fg">
            {t("focus.cycle.resume")}
          </button>
          <button type="button" onClick={() => cycleStore.endRest()} className="min-h-[24px] shrink-0 rounded border border-line px-2 hover:text-fg">
            {t("focus.cycle.skip")}
          </button>
        </div>
      </section>
    );
  }
  if (!run) return null;
  const blockLeft = cfg.on ? Math.max(0, cfg.blockMin * 60 - cycleStore.peekBlockSecs(run.id, secs)) : 0;
  const blocks = cfg.on ? blocksToday() : 0;
  const pct = run.estimateMin ? Math.min(100, (secs / (run.estimateMin * 60)) * 100) : 0;

  async function finish() {
    if (finishing.current) return;
    finishing.current = true;
    const id = run!.id;
    try {
      await focusStore.stop();
      await api.taskComplete(id);
    } catch (e) {
      onError(errText(e));
    } finally {
      finishing.current = false;
    }
    onDone();
  }

  return (
    <section aria-label={t("focus.barLabel")} className="shrink-0 border-t border-edge bg-ink/60">
      {run.estimateMin && (
        <div className="h-0.5 bg-edge" role="presentation">
          <div className={`h-full ${over ? "bg-danger" : "bg-accent"}`} style={{ width: `${pct}%` }} />
        </div>
      )}
      <div className="flex items-center gap-2 px-3 py-1.5 text-xs">
        <span className="shrink-0 rounded-full border border-accent px-1.5 text-[10px] text-accent-text">{t("focus.badge")}</span>
        <span className="min-w-0 flex-1 truncate text-fg">{run.title}</span>
        {cfg.on && (
          <span className="shrink-0 text-faint" title={blocks === 1 ? t("focus.cycle.blocksOne") : t("focus.cycle.blocks", { n: blocks })}>
            {t("focus.cycle.blockLeft", { time: clock(blockLeft) })}
          </span>
        )}
        <span className={`shrink-0 font-mono tabular-nums ${over ? "text-danger" : "text-accent-text"}`} role="timer">
          {clock(secs)}
          {run.estimateMin ? ` / ${t("focus.minutes", { min: run.estimateMin })}` : ""}
        </span>
        <button type="button" onClick={() => void focusStore.stop()} className="min-h-[24px] shrink-0 rounded border border-line px-2 hover:text-fg">
          {t("focus.pauseButton")}
        </button>
        <button type="button" onClick={() => void finish()} className="min-h-[24px] shrink-0 rounded border border-line px-2 hover:text-fg">
          {t("focus.doneButton")}
        </button>
      </div>
    </section>
  );
}
