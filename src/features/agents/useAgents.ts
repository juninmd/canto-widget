import { useCallback, useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { api, errText, type AgentsView } from "../../lib/api";

const AGENTS_EVENT = "canto://agents";
const NONE: AgentsView = { accounts: [], sessions: [] };

/** The accounts and their sessions, asked again whenever a tool says something; `active` false keeps everything off while locked. */
export function useAgents(active = true) {
  const [view, setView] = useState<AgentsView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const live = useRef(true);

  const load = useCallback(async () => {
    try {
      const next = await api.agentsList();
      if (live.current) setView(next ?? NONE);
    } catch (e) {
      if (live.current) setError(errText(e));
    }
  }, []);

  useEffect(() => {
    if (!active) {
      setView(null);
      return;
    }
    live.current = true;
    void load();
    const off = listen(AGENTS_EVENT, () => void load()).catch(() => () => {});
    return () => {
      live.current = false;
      void off.then((fn) => fn());
    };
  }, [active, load]);

  const run = useCallback(async (change: () => Promise<AgentsView>): Promise<boolean> => {
    setBusy(true);
    setError("");
    try {
      setView((await change()) ?? NONE);
      return true;
    } catch (e) {
      setError(errText(e));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return { view, error, busy, run, load };
}
