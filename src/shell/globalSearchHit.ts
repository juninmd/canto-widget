import type { Note } from "../lib/api";
import { saveView } from "../features/agenda/agendaView";
import { resolveNoteLink } from "../features/notes/noteLinkJump";
import type { SectionId } from "../features/settings/settingsGroups";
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

export type JumpNav = {
  setJump: (update: (prev: TabJump) => TabJump) => void;
  setSettingsFocus: (focus: SectionId | null) => void;
  setTab: (tab: Tab) => void;
  setAlertsOpen: (open: boolean) => void;
  setFocusId?: (id: string | null) => void;
};

/** Sends a global-search hit to its tab; the caller closes the search overlay. */
export function navigateHit(nav: JumpNav, target: SearchTarget, query: string, hit?: SearchHit) {
  if (target === "alerts") {
    nav.setFocusId?.(hit?.itemId ?? null);
    nav.setAlertsOpen(true);
  } else {
    const destination = target === "transcripts" ? "agenda" : target;
    if (destination === "agenda") saveView(target === "transcripts" ? "meetings" : "today");
    nav.setFocusId?.(null);
    nav.setJump((prev) => nextJump(prev, target, query, hit));
    nav.setSettingsFocus(null);
    nav.setTab(destination);
  }
}

/** One click on a note's link chip: the exact task, planner day or agenda event, falling back to the plain tab. */
export function openNoteLink(nav: JumpNav, today: string, kind: "task" | "event", id: string) {
  void resolveNoteLink(kind, id, today).then((jump) => {
    const hit: SearchHit = { tab: jump.target, query: "", itemId: jump.itemId, day: jump.day };
    if (jump.target === "agenda") saveView("today");
    nav.setJump((prev) => nextJump(prev, jump.target, "", hit));
    nav.setSettingsFocus(null);
    nav.setTab(jump.target);
  });
}
