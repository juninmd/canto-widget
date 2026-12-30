import type { Note } from "../lib/api";
import type { Tab } from "./TabBar";

/** Global-search destinations: tabs plus the two things that live inside another tab or window. */
export type SearchTarget = Tab | "transcripts" | "alerts";

/** Structured result metadata: every row knows where it goes and which exact item it opens. */
export type SearchHit = {
  tab: SearchTarget;
  query: string;
  /** Task id, note id, transcript file name, clip id, agenda event id, ... */
  itemId?: string;
  /** The note already loaded by search, so the editor opens without another read. */
  note?: Note;
  /** Day of a task outside today, so the planner can select that day. */
  day?: string;
  /** Agenda event Meet link, when present. */
  meet?: string;
};

/** Payload App keeps between a search jump and the destination tab. */
export type TabJump = {
  query: string;
  seq: number;
  target?: Tab | "transcripts";
  itemId?: string;
  note?: Note;
  day?: string;
  meet?: string;
};

export const NO_JUMP: TabJump = { query: "", seq: 0 };

/** Clears the tab-level jump while keeping the sequence monotonic. */
export const clearJump = (jump: TabJump): TabJump => ({ query: "", seq: jump.seq });

/** Turns a search hit into the next tab jump; group headers have no hit and only carry the query. */
export function nextJump(prev: TabJump, target: Tab | "transcripts", query: string, hit?: SearchHit): TabJump {
  const destination = target === "transcripts" ? "agenda" : target;
  return {
    query: destination === "agenda" && target !== "transcripts" ? "" : query,
    seq: prev.seq + 1,
    target,
    itemId: hit?.itemId,
    note: hit?.note,
    day: hit?.day,
    meet: hit?.meet,
  };
}
