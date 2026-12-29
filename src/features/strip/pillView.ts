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
  | { kind: "bird"; key: string }
  | { kind: "music"; track: StripTrack }
  | { kind: "calm" };

/** The join action opens the first event with a link, so only that one may offer the button. */
export const joinable = (event: StripDayEvent, agenda: readonly StripDayEvent[]) => event.meet && agenda.find((e) => e.meet) === event;

/** Every option the pill could show right now, in the order it matters: a sign-in code, a screenshot, meetings about to start, a waiting agent, the focus task, what the bird says, and music only when nothing else is on. */
export function pillQueue(snap: StripSnapshot | null, focus: SharedFocus | null, now: number, line: string | null = null): PillView[] {
  const queue: PillView[] = [];
  if (snap?.code) queue.push({ kind: "code", code: snap.code });
  if (snap?.shot) queue.push({ kind: "shot", shot: snap.shot });
  const agenda = snap?.agenda ?? [];
  for (const event of agenda) {
    if (event.start_ms - now <= BEFORE_MS && now - event.start_ms <= AFTER_MS) queue.push({ kind: "meeting", event, joinable: joinable(event, agenda) });
  }
  const notice = noticeOf(snap?.agents);
  if (notice) queue.push({ kind: "agent", notice });
  if (focus) queue.push({ kind: "focus", focus });
  if (line) queue.push({ kind: "bird", key: line });
  if (queue.length === 0 && snap?.music) queue.push({ kind: "music", track: snap.music });
  return queue.length ? queue : [{ kind: "calm" }];
}

/** The one thing that matters now: a sign-in code someone is waiting to type, a screenshot gone in seconds, a meeting about to start, an agent stopped until the person answers, then the task in focus, then the music, then the calm line. */
export function pickView(snap: StripSnapshot | null, focus: SharedFocus | null, now: number): PillView {
  return pillQueue(snap, focus, now)[0];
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
