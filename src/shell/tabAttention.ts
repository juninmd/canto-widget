import type { AgendaItem, AgentsView } from "../lib/api";
import type { BriefData } from "../features/brief/useBrief";
import { kindOf } from "../features/alerts/alerts";
import { noticeOf } from "../features/agents/usage";
import { attentionCount } from "../features/forge/forgeAttention";
import type { Tab } from "./TabBar";

export const ATTENTION_CAP = 99;

export type AttentionInput = {
  unlocked: boolean;
  privacy: boolean;
  now: Date;
  brief: BriefData;
  alerts: readonly AgendaItem[];
  agents: AgentsView | null;
};

const cap = (n: number) => Math.min(ATTENTION_CAP, Math.max(0, Math.trunc(n)));

/** Pending items per tab; zeros are omitted and a locked or private vault never shows anything. */
export function tabAttention({ unlocked, privacy, now, brief, alerts, agents }: AttentionInput): Partial<Record<Tab, number>> {
  if (!unlocked || privacy) return {};
  const out: Partial<Record<Tab, number>> = {};
  const put = (tab: Tab, n: number) => {
    const value = cap(n);
    if (value > 0) out[tab] = value;
  };
  const forges = brief.forges ?? { github: null, gitlab: null, githubSignals: {} };
  const github = forges.github ? attentionCount(forges.github, now, forges.githubSignals) : 0;
  const gitlab = forges.gitlab ? attentionCount(forges.gitlab, now) : 0;
  const mentions = cap(brief.mentions ?? 0);
  // mentions_unread is one total across the forges; it rides on GitHub when present, else on GitLab.
  if (forges.github) put("github", github + mentions);
  if (forges.gitlab) put("gitlab", gitlab + (forges.github ? 0 : mentions));
  put("gmail", brief.mail?.unread ?? 0);
  put("agenda", alerts.filter((a) => { const kind = kindOf(a); return kind === "invite" || kind === "meeting"; }).length);
  const notice = noticeOf(agents);
  if (notice?.state === "waiting") put("agents", notice.count);
  return out;
}
