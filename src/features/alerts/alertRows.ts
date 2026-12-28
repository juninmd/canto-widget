import type { AlertCardData } from "./alertGroups";
import type { ArrivesOpen } from "./alertPrefs";
import { kindOf, levelLabel, prLabel } from "./alerts";
import { summary } from "./AlertStrip";
import { hour, status as agendaStatus } from "../agenda/agenda";
import { timeAgo } from "../../lib/time";

/** Rows on screen before "mais N"; the worst come first. */
export const ROWS_SHOWN = 3;

/** What happened, in the one line the alert has at rest. */
export function rowTitle({ head, ref }: AlertCardData): string {
  switch (kindOf(head)) {
    case "pr":
      return [prLabel(head.tag), ref?.short ?? head.title].join(" · ");
    case "mention":
      return [summary(head), ref?.short].filter(Boolean).join(" · ");
    case "status":
      return `${head.title} · ${levelLabel(head.tag)}`;
    default:
      return head.title;
  }
}

/** How soon, or how long ago; empty when the alert has no time of its own. */
export function rowWhen({ head }: AlertCardData): string {
  switch (kindOf(head)) {
    case "meeting":
    case "invite":
      return agendaStatus(head).label;
    case "task":
      return head.start ? hour(head) : "";
    default:
      return head.start ? timeAgo(head.start) : "";
  }
}

/** Whether the alert shows its details as it arrives, by the choice in Settings. */
export function opensOnArrival(card: AlertCardData, arrive: ArrivesOpen): boolean {
  if (arrive === "none") return false;
  return kindOf(card.head) === "meeting" || (arrive === "severe" && card.tone === "danger");
}
