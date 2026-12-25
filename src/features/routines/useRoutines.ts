import { useCallback, useEffect, useState } from "react";
import { api, errText, type Routine, type RoutineDraft } from "../../lib/api";
import { useLatestRequest } from "../../lib/useLatestRequest";

/** The routines of `today` and what can be done to them; every change reloads, since Rust decides what each day holds. */
export function useRoutines(today: string, version: number | undefined, onError: (message: string) => void) {
  const [routines, setRoutines] = useState<Routine[] | null>(null);
  const [error, setError] = useState("");
  const [running, setRunning] = useState<ReadonlySet<string>>(new Set());
  const { bump, isLatest } = useLatestRequest();

  const reload = useCallback(async () => {
    const id = bump();
    try {
      const list = await api.routinesList(today);
      if (!isLatest(id)) return;
      setRoutines(list ?? []);
      setError("");
    } catch (e) {
      if (isLatest(id)) setError(errText(e));
    }
  }, [today, bump, isLatest]);

  useEffect(() => {
    void reload();
  }, [reload, version]);

  async function act(fn: () => Promise<unknown>): Promise<boolean> {
    try {
      await fn();
      return true;
    } catch (e) {
      onError(errText(e));
      return false;
    } finally {
      await reload();
    }
  }

  async function run(series: string, step: string | null) {
    setRunning((s) => new Set(s).add(series));
    await act(() => api.routineRun(today, series, step));
    setRunning((s) => new Set([...s].filter((x) => x !== series)));
  }

  return {
    routines,
    error,
    running,
    reload,
    run,
    save: (series: string | null, draft: RoutineDraft, auto: boolean) => act(() => api.routineSave(today, series, draft, auto)),
    check: (id: string, step: string | null, done: boolean) => act(() => api.routineCheck(today, id, step, done)),
    pause: (series: string, paused: boolean) => act(() => api.routinePause(today, series, paused)),
    end: (series: string) => act(() => api.routineEnd(today, series)),
  };
}
