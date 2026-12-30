import { useCallback, useEffect, useState } from "react";
import { api, errText, type AgendaItem } from "../../lib/api";
import { useLatestRequest } from "../../lib/useLatestRequest";
import { addDays } from "../planner/plannerView";
import { windowOf } from "./agendaDay";
import { REFOCUS_MIN_MS, type Agenda } from "./useAgenda";
import { useCalendarsChanged } from "./useCalendarsChanged";
import { useRefocus } from "./useRefocus";

/** Local Monday midnight through Sunday 23:59:59, as the agenda command expects. */
export function weekWindow(weekStart: string): { timeMin: string; timeMax: string } {
  return { timeMin: windowOf(weekStart).timeMin, timeMax: windowOf(addDays(weekStart, 6)).timeMax };
}

/** Fetches the whole visible week while the Semana view is on, again on refocus or calendar changes. */
export function useWeekAgenda(weekStart: string, active: boolean): Agenda {
  const [items, setItems] = useState<AgendaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const { bump, isLatest } = useLatestRequest();

  const load = useCallback(async () => {
    if (!active) return;
    const id = bump();
    setLoading(true);
    try {
      const { timeMin, timeMax } = weekWindow(weekStart);
      const next = await api.agendaToday(timeMin, timeMax);
      if (!isLatest(id)) return;
      setItems(next);
      setFetchedAt(Date.now());
      setError("");
    } catch (e) {
      // The items already on screen stay: a failed refresh is a banner, not an empty week.
      if (isLatest(id)) setError(errText(e));
    } finally {
      if (isLatest(id)) setLoading(false);
    }
  }, [weekStart, active, bump, isLatest]);

  useEffect(() => {
    if (!active) {
      bump();
      setItems([]);
      setFetchedAt(null);
      setError("");
      setLoading(false);
      return;
    }
    setItems([]);
    setFetchedAt(null);
    setError("");
    void load();
  }, [active, load, bump]);

  useCalendarsChanged(() => void load(), active);

  useRefocus(() => {
    if (Date.now() - (fetchedAt ?? 0) >= REFOCUS_MIN_MS) void load();
  }, active);

  return { items, loading, error, fetchedAt, reload: load };
}
