import { useSyncExternalStore } from "react";

const KEY = "canto.updateNoticeHours";
/** 0 turns the background check (and its toast) off. */
export const UPDATE_NOTICE_OPTIONS = [0, 1, 6, 12, 24] as const;
export type UpdateNoticeHours = (typeof UPDATE_NOTICE_OPTIONS)[number];
const DEFAULT_HOURS: UpdateNoticeHours = 6;

/** Nothing saved, or a value that isn't one of the offered options, keeps the default. */
export function parseNoticeHours(raw: string | null): UpdateNoticeHours {
  if (raw === null || raw.trim() === "") return DEFAULT_HOURS;
  const n = Number(raw);
  return (UPDATE_NOTICE_OPTIONS as readonly number[]).includes(n) ? (n as UpdateNoticeHours) : DEFAULT_HOURS;
}

const listeners = new Set<() => void>();

// Kept in memory too, so a blocked storage still honours the choice until the app restarts.
let session: UpdateNoticeHours | null = null;

function read(): UpdateNoticeHours {
  if (session !== null) return session;
  try {
    return parseNoticeHours(localStorage.getItem(KEY));
  } catch {
    return DEFAULT_HOURS;
  }
}

export function setUpdateNoticeHours(next: UpdateNoticeHours): void {
  session = next;
  try {
    localStorage.setItem(KEY, String(next));
  } catch {
    // Storage blocked: the choice lasts only until the app restarts.
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => void listeners.delete(l);
}

/** Shared by the background check (App) and the Settings select, which live in different trees. */
export function useUpdateNoticeHours(): UpdateNoticeHours {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_HOURS);
}
