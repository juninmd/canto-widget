import { useCallback, useEffect, useRef, useState } from "react";
import type { Note } from "../../lib/api";
import type { Draft } from "./NoteEditor";

export const EMPTY_DRAFT: Draft = { id: undefined, title: "", body: "", tags: "", link: null };
export const draftOfNote = (n: Note): Draft => ({ id: n.id, title: n.title, body: n.body, tags: n.tags.join(", "), link: n.link ?? null });

/** Opens the exact note a global-search row points to; a repeated jump to the same note opens it again. */
export function useNoteJump(note: Note | undefined, seq: number | undefined, open: (d: Draft) => void) {
  const latest = useRef(open);
  latest.current = open;
  useEffect(() => {
    if (note) latest.current(draftOfNote(note));
  }, [note, seq]);
}

export type NoteDraft = {
  draft: Draft;
  /** The draft as it was when the editor opened, to tell whether Esc would throw away typing. */
  original: Draft;
  editing: boolean;
  setDraft: (d: Draft) => void;
  open: (d?: Draft) => void;
  close: () => void;
};

/**
 * The note being edited, owned above the Notes tab so switching tabs doesn't unmount it away.
 * Dropped when `active` turns false: a locked vault must not leave note text behind in the UI.
 */
export function useNoteDraft(active = true): NoteDraft {
  const [state, setState] = useState({ draft: EMPTY_DRAFT, original: EMPTY_DRAFT, editing: false });
  const setDraft = useCallback((draft: Draft) => setState((s) => ({ ...s, draft })), []);
  const open = useCallback((draft: Draft = EMPTY_DRAFT) => setState({ draft, original: draft, editing: true }), []);
  const close = useCallback(() => setState({ draft: EMPTY_DRAFT, original: EMPTY_DRAFT, editing: false }), []);
  useEffect(() => {
    if (!active) close();
  }, [active, close]);
  return { ...state, setDraft, open, close };
}
