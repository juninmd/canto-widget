import { useMemo } from "react";
import type { AgendaItem } from "../lib/api";
import { useBrief } from "../features/brief/useBrief";
import { useAgents } from "../features/agents/useAgents";
import { tabAttention } from "./tabAttention";

/** Shares the brief and agents view with their tabs: no extra fetch, and nothing private survives a lock. */
export function useTabAttention(input: { unlocked: boolean; privacy: boolean; today: string; alerts: readonly AgendaItem[] }) {
  const { unlocked, privacy, today, alerts } = input;
  const { data: brief } = useBrief(today, unlocked);
  const { view: agents } = useAgents(unlocked);
  return useMemo(
    () => tabAttention({ unlocked, privacy, now: new Date(), brief, alerts, agents }),
    [unlocked, privacy, brief, alerts, agents],
  );
}
