import type { AgendaItem } from "../../lib/api";
import { INVITE_PREFIX, kindOf } from "./alerts";

export type QuickId = "accept" | "maybe" | "decline" | "approve" | "changes" | "merge" | "draft" | "closePr" | "react" | "reply" | "comment";

/** Which quick actions fit an alert: an invite answers, a PR is judged by what happened to it, a mention is answered. */
export function quickActionsOf(e: AgendaItem, isPr: boolean): QuickId[] {
  const kind = kindOf(e);
  if (kind === "invite" && e.id.startsWith(INVITE_PREFIX)) return ["accept", "maybe", "decline"];
  if (!isPr) return [];
  if (kind === "mention") return ["reply", "react"];
  switch (e.tag) {
    case "review":
    case "assigned":
      return ["approve", "changes", "comment", "closePr"];
    case "ci":
    case "conflict":
      return ["draft", "comment", "closePr"];
    case "changes":
    case "stalled":
      return ["draft", "comment", "closePr"];
    case "ready":
    case "approved":
    case "ci-pass":
      return ["merge", "draft", "comment", "closePr"];
    case "merged":
      return [];
    default:
      return ["comment"];
  }
}

/** Hard to take back: the first click only asks. */
export const NEEDS_CONFIRM: ReadonlySet<QuickId> = new Set(["decline", "merge", "draft", "closePr"]);
/** These need words from the user before they can be sent. */
export const NEEDS_TEXT: ReadonlySet<QuickId> = new Set(["changes", "reply", "comment"]);
/** The card stays after these: they don't settle anything. */
export const KEEPS_CARD: ReadonlySet<QuickId> = new Set(["react"]);
export const ASK_MS = 4000;

/** GitHub and GitLab name the merge methods the same; the first one the project allows wins, squash preferred. */
export function pickMethod(allowed: string[]): "squash" | "merge" | "rebase" {
  return (["squash", "merge", "rebase"] as const).find((m) => allowed.includes(m)) ?? "merge";
}
