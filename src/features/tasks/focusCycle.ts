import { useCallback, useState, useSyncExternalStore } from "react";
import { todayLocal } from "../../lib/ipc/time";

const KEY = "canto.focusCycle";
const BLOCKS_KEY = "canto.focusBlocks";

export const BLOCK_CHOICES = [25, 45, 50] as const;
export const BREAK_CHOICES = [5, 10] as const;
/** After this many blocks in a day-run the break is the long one. */
export const LONG_EVERY = 4;
export const LONG_BREAK_MIN = 15;

export type CycleConfig = { on: boolean; blockMin: number; breakMin: number };
const DEFAULT: CycleConfig = { on: false, blockMin: 25, breakMin: 5 };

/** Off unless the user turned it on; anything unreadable or out of the offered choices falls back to the default. */
export function readCycle(): CycleConfig {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<CycleConfig> | null;
    const pick = (v: unknown, from: readonly number[], d: number) => (from.includes(v as number) ? (v as number) : d);
    return { on: raw?.on === true, blockMin: pick(raw?.blockMin, BLOCK_CHOICES, DEFAULT.blockMin), breakMin: pick(raw?.breakMin, BREAK_CHOICES, DEFAULT.breakMin) };
  } catch {
    return DEFAULT;
  }
}

export function useCycleConfig() {
  const [cfg, setCfg] = useState(readCycle);
  const change = useCallback((patch: Partial<CycleConfig>) => {
    setCfg((c) => {
      const next = { ...c, ...patch };
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);
  return [cfg, change] as const;
}

/** The break that follows the `done`-th block of the day: every fourth one is long. */
export function breakAfter(done: number, cfg: CycleConfig): { long: boolean; minutes: number } {
  const long = done > 0 && done % LONG_EVERY === 0;
  return { long, minutes: long ? LONG_BREAK_MIN : cfg.breakMin };
}

/** Blocks finished today; yesterday's count is gone by itself. */
export function blocksToday(day = todayLocal()): number {
  try {
    const raw = JSON.parse(localStorage.getItem(BLOCKS_KEY) ?? "null") as { day?: string; n?: number } | null;
    return raw?.day === day && Number.isInteger(raw.n) && (raw.n as number) > 0 ? (raw.n as number) : 0;
  } catch {
    return 0;
  }
}

function addBlock(day = todayLocal()): number {
  const n = blocksToday(day) + 1;
  try {
    localStorage.setItem(BLOCKS_KEY, JSON.stringify({ day, n }));
  } catch {
    // A full or blocked storage only loses the counter, never the timer.
  }
  return n;
}

export type Rest = {
  long: boolean;
  /** Wall-clock ms when the break ends. */
  until: number;
  task: { id: string; title: string; estimateMin: number | null; trackedSecs: number };
  /** Set once the break ran out, so the "break is over" notice rings once. */
  over: boolean;
};

type Cycle = { blockRunId: string | null; blockStartSecs: number; rest: Rest | null };

/** Which block the running task is in and the break that follows. Lives in RAM: a restart starts a fresh block. */
export function createCycleStore(now: () => number = Date.now) {
  let state: Cycle = { blockRunId: null, blockStartSecs: 0, rest: null };
  const listeners = new Set<() => void>();
  const emit = (next: Cycle) => {
    state = next;
    listeners.forEach((l) => l());
  };
  return {
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    get: () => state,
    /** Seconds into the current block, starting one the first time a run is seen. */
    blockSecs(runId: string, totalSecs: number): number {
      if (state.blockRunId !== runId) emit({ ...state, blockRunId: runId, blockStartSecs: totalSecs });
      return Math.max(0, totalSecs - (state.blockRunId === runId ? state.blockStartSecs : totalSecs));
    },
    /** Same as `blockSecs` but never starts a block, so render can call it. */
    peekBlockSecs: (runId: string, totalSecs: number) => (state.blockRunId === runId ? Math.max(0, totalSecs - state.blockStartSecs) : 0),
    /** A block is done: counts it and starts the break for `task`. Answers the break that was started. */
    finishBlock(task: Rest["task"], cfg: CycleConfig): { long: boolean; minutes: number; done: number } {
      const done = addBlock();
      const b = breakAfter(done, cfg);
      emit({ blockRunId: null, blockStartSecs: 0, rest: { long: b.long, until: now() + b.minutes * 60_000, task, over: false } });
      return { ...b, done };
    },
    markOver() {
      if (state.rest && !state.rest.over) emit({ ...state, rest: { ...state.rest, over: true } });
    },
    /** Leaves the break, either to go back to work or to skip it. */
    endRest() {
      emit({ blockRunId: null, blockStartSecs: 0, rest: null });
    },
  };
}

export const cycleStore = createCycleStore();

export function useRest(): Rest | null {
  return useSyncExternalStore(cycleStore.subscribe, () => cycleStore.get().rest);
}
