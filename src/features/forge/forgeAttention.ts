import type { ForgeItem, ForgeLists, ForgeSection } from "../../lib/api";
import { checkKey, type CiMap, type ConflictMap, type ReviewMap } from "./forgeChecks";
import { overdue, waitHours } from "./reviewRadar";

export type Signals = { ci?: CiMap; conflicts?: ConflictMap; reviews?: ReviewMap };

/** Sections where something can be waiting on me: a review I owe, a PR someone else opened in my repository, or a PR of mine that is stuck. */
export const ATTENTION_SECTIONS: ForgeSection[] = ["review_requested", "others_prs", "my_prs"];

export type AttentionReason = "sla" | "others" | "ci" | "conflict" | "changes";

/** Why the item asks for me, or null when it does not; the first cause wins so the row names one reason. */
export function attentionReason(section: ForgeSection, item: ForgeItem, now: Date, s: Signals = {}): AttentionReason | null {
  if (!item.is_pr || item.draft) return null;
  const key = checkKey(item.repo, item.number);
  if (section === "review_requested") return overdue(waitHours(item, now)) ? "sla" : null;
  // Someone else is waiting for me to look at it; no SLA of its own, it asks from the first reading.
  if (section === "others_prs") return "others";
  if (section !== "my_prs") return null;
  if (s.ci?.[key] === "failure") return "ci";
  if (item.conflict === true || s.conflicts?.[key] === true) return "conflict";
  return s.reviews?.[key]?.changes === true ? "changes" : null;
}

export const needsAttention = (section: ForgeSection, item: ForgeItem, now: Date, s: Signals = {}): boolean => attentionReason(section, item, now, s) !== null;

export function attentionCount(lists: ForgeLists, now: Date, s: Signals = {}): number {
  return ATTENTION_SECTIONS.reduce((n, key) => n + lists[key].items.filter((it) => needsAttention(key, it, now, s)).length, 0);
}
