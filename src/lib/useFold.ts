import { useEffect, useState } from "react";

const key = (tab: string) => `canto.fold.${tab}`;
type Listener = () => void;
const listeners = new Map<string, Set<Listener>>();

function emit(tab: string) {
  listeners.get(tab)?.forEach((fn) => fn());
}

function subscribe(tab: string, fn: Listener): () => void {
  const set = listeners.get(tab) ?? new Set<Listener>();
  set.add(fn);
  listeners.set(tab, set);
  return () => void set.delete(fn);
}

/** Opens one folded block of `tab` and notifies the hooks already mounted in this window. */
export function openFold(tab: string, id: string): void {
  const closed = closedIds(tab).filter((c) => c !== id);
  try {
    localStorage.setItem(key(tab), JSON.stringify(closed));
  } catch {
    // blocked storage: notify this window anyway
  }
  emit(tab);
}

function closedIds(tab: string): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(key(tab)) ?? "[]");
    return Array.isArray(raw) ? raw.filter((k): k is string => typeof k === "string") : [];
  } catch {
    return [];
  }
}

/** Whether one block of a tab is open, remembered per tab. Everything starts open, so nothing hides until the user folds it. */
export function useFold(tab: string, id: string): [boolean, () => void] {
  const [open, setOpen] = useState(() => !closedIds(tab).includes(id));
  useEffect(() => subscribe(tab, () => setOpen(!closedIds(tab).includes(id))), [tab, id]);
  const toggle = () => {
    // Re-read the store: sibling blocks of the same tab write to it too, and each keeps only its own state.
    const closed = closedIds(tab).filter((c) => c !== id);
    if (open) closed.push(id);
    try {
      localStorage.setItem(key(tab), JSON.stringify(closed));
    } catch {
      // blocked storage: the fold lasts until the window closes
    }
    emit(tab);
    setOpen(!open);
  };
  return [open, toggle];
}
