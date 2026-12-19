import { api } from "../../lib/api";

/** "MM:SS", or "H:MM:SS" past the hour. */
export function clock(secs: number): string {
  const s = Math.max(0, Math.floor(secs));
  const [h, m, r] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60];
  const mm = String(m).padStart(2, "0");
  const rr = String(r).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${rr}` : `${mm}:${rr}`;
}

export const minutesOf = (secs: number) => Math.floor(secs / 60);

export const isOver = (secs: number, estimateMin?: number | null) => !!estimateMin && secs > estimateMin * 60;

/** Estimates worth a chip; anything else is one of these or none. */
export const ESTIMATES = [15, 25, 45, 60, 90] as const;

export type Running = {
  id: string;
  title: string;
  estimateMin: number | null;
  /** Seconds already in the vault when this run began. */
  savedSecs: number;
  /** Wall-clock ms of the last successful flush; only advances by whole seconds, so no time is lost. */
  flushedAt: number;
  /** Ring the "over the estimate" nudge once per run. */
  nudged: boolean;
};

type Deps = { add: (id: string, secs: number) => Promise<unknown>; now: () => number; every: number };

/** Periodic write during a long focus run: five minutes keeps the vault from re-sealing twice a minute. */
export const FLUSH_MS = 5 * 60_000;

/**
 * One task runs at a time. Time is counted from the wall clock (a hidden webview's timers sleep) and
 * flushed to the vault every five minutes and on pause, hide or stop, so elapsed time stays exact.
 */
export function createFocusStore(deps: Deps) {
  let running: Running | null = null;
  let timer: ReturnType<typeof setInterval> | undefined;
  const listeners = new Set<() => void>();
  let onError: (e: unknown) => void = () => {};
  let onSaved: () => void = () => {};
  const emit = (next: Running | null) => {
    running = next;
    listeners.forEach((l) => l());
  };
  const pending = (r: Running) => Math.max(0, Math.floor((deps.now() - r.flushedAt) / 1000));

  /** Seconds this run has added on top of what the vault already holds. */
  const unflushed = () => (running ? pending(running) : 0);
  const totalSecs = () => (running ? running.savedSecs + pending(running) : 0);
  /**
   * Ms until the run's total next reaches `offsetMs` past a multiple of `periodMs`: where the clock (or the minute
   * count) changes.
   */
  const msToNext = (periodMs: number, offsetMs = 0) => {
    if (!running) return periodMs;
    const elapsed = running.savedSecs * 1000 + Math.max(0, deps.now() - running.flushedAt) - offsetMs;
    return periodMs - (((elapsed % periodMs) + periodMs) % periodMs);
  };

  // One flush at a time: two overlapping ones (a double-click on pause, the minute timer racing a stop) would read the
  // same flushedAt and save the same seconds twice.
  let queue: Promise<void> = Promise.resolve();
  function flush(announce: boolean): Promise<boolean> {
    const next = queue.then(() => flushNow(announce));
    queue = next.then(() => {}, () => {});
    return next;
  }

  /** Resolves false when the save failed, so the caller keeps the run and its unsaved seconds. */
  async function flushNow(announce: boolean): Promise<boolean> {
    const r = running;
    if (!r) return true;
    const secs = pending(r);
    if (secs === 0) return true;
    try {
      await deps.add(r.id, secs);
    } catch (e) {
      onError(e);
      return false;
    }
    if (running?.id === r.id) emit({ ...running, savedSecs: running.savedSecs + secs, flushedAt: running.flushedAt + secs * 1000 });
    if (announce) onSaved();
    return true;
  }

  let op = 0;
  let halting = 0;

  /** Ends the run only once its seconds are saved; a failed save leaves it running for the next stop. */
  async function halt(): Promise<boolean> {
    halting++;
    clearInterval(timer);
    timer = undefined;
    try {
      const saved = await flush(true);
      if (saved) emit(null);
      return saved;
    } finally {
      halting = Math.max(0, halting - 1);
    }
  }

  return {
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get: () => running,
    unflushed,
    totalSecs,
    msToNext,
    setHandlers(h: { onError?: (e: unknown) => void; onSaved?: () => void }) {
      onError = h.onError ?? onError;
      onSaved = h.onSaved ?? onSaved;
    },
    async start(task: { id: string; title: string; estimateMin?: number | null; trackedSecs?: number }) {
      if (running?.id === task.id && halting === 0) return;
      const myOp = ++op;
      if (!(await halt())) return;
      if (myOp !== op) return;
      emit({
        id: task.id,
        title: task.title,
        estimateMin: task.estimateMin ?? null,
        savedSecs: task.trackedSecs ?? 0,
        flushedAt: deps.now(),
        nudged: false,
      });
      timer = setInterval(() => void flush(false), deps.every);
    },
    /** Keeps the estimate in sync when it is edited while the task runs. */
    setEstimate(id: string, estimateMin: number | null) {
      if (running?.id === id) emit({ ...running, estimateMin });
    },
    markNudged() {
      if (running) emit({ ...running, nudged: true });
    },
    async stop() {
      ++op;
      await halt();
    },
    /** Flushes the pending seconds now (hiding the window, pagehide, an explicit pause). */
    flush() {
      return flush(true);
    },
    /** For a vault that just locked: nothing can be saved, and the last interval is the price. */
    discard() {
      ++op;
      halting = 0;
      clearInterval(timer);
      timer = undefined;
      emit(null);
    },
  };
}

export const focusStore = createFocusStore({ add: api.taskAddTime, now: Date.now, every: FLUSH_MS });

// A hidden webview may sleep its timers; persist as soon as it is hidden or the page goes away.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => void focusStore.flush());
  window.addEventListener("beforeunload", () => void focusStore.flush());
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" || document.hidden) void focusStore.flush();
  });
}
