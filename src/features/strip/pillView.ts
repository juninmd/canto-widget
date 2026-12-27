import type { StripCode, StripDayEvent, StripItem, StripShot, StripSnapshot, StripTrack } from "../../lib/api";
import type { SharedFocus } from "./sharedFocus";
import { noticeOf, type AgentNotice } from "../agents/usage";
import { levelOf, pillText } from "./stripModel";

const MIN = 60_000;
/** A meeting takes the pill from ten minutes before it starts until five minutes in, when whoever is late has joined. */
const BEFORE_MS = 10 * MIN;
const AFTER_MS = 5 * MIN;

export type PillView =
  | { kind: "code"; code: StripCode }
  | { kind: "shot"; shot: StripShot }
  | { kind: "meeting"; event: StripDayEvent; joinable: boolean }
  | { kind: "agent"; notice: AgentNotice }
  | { kind: "focus"; focus: SharedFocus }
  | { kind: "music"; track: StripTrack }
  | { kind: "calm" };

/** The join action opens the first event with a link, so only that one may offer the button. */
export const joinable = (event: StripDayEvent, agenda: readonly StripDayEvent[]) => event.meet && agenda.find((e) => e.meet) === event;

/** The one thing that matters now: a sign-in code someone is waiting to type, a screenshot gone in seconds, a meeting about to start, an agent stopped until the person answers, then the task in focus, then the music, then the calm line. */
export function pickView(snap: StripSnapshot | null, focus: SharedFocus | null, now: number): PillView {
  if (snap?.code) return { kind: "code", code: snap.code };
  if (snap?.shot) return { kind: "shot", shot: snap.shot };
  const agenda = snap?.agenda ?? [];
  const event = agenda.find((e) => e.start_ms - now <= BEFORE_MS && now - e.start_ms <= AFTER_MS);
  if (event) return { kind: "meeting", event, joinable: joinable(event, agenda) };
  const notice = noticeOf(snap?.agents);
  if (notice) return { kind: "agent", notice };
  if (focus) return { kind: "focus", focus };
  return snap?.music ? { kind: "music", track: snap.music } : { kind: "calm" };
}

const COUNTS: ReadonlySet<StripItem> = new Set(["tasks", "reviews", "notices"]);
const CALM_EXTRAS = 2;

/** The clock and two of the chosen items: what needs attention first, then the user's order. A zero is not news. */
export function calmItems(items: readonly StripItem[], snap: StripSnapshot | null): StripItem[] {
  if (!snap) return ["clock"];
  const rest = items.filter((i) => i !== "clock" && i !== "event" && pillText(i, snap) !== null && !(COUNTS.has(i) && pillText(i, snap) === "0"));
  const loud = rest.filter((i) => levelOf(i, snap) !== "");
  return ["clock", ...[...loud, ...rest.filter((i) => !loud.includes(i))].slice(0, CALM_EXTRAS)];
}

/** Events of the same local day as `now`; the cache looks twelve hours ahead and may reach tomorrow. */
export function restOfDay(agenda: readonly StripDayEvent[], now: Date): StripDayEvent[] {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  return agenda.filter((e) => e.start_ms < end).slice(0, 3);
}
