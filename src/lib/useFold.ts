import { useState } from "react";

const key = (tab: string) => `canto.fold.${tab}`;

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
  const toggle = () => {
    // Re-read the store: sibling blocks of the same tab write to it too, and each keeps only its own state.
    const closed = closedIds(tab).filter((c) => c !== id);
    if (open) closed.push(id);
    try {
      localStorage.setItem(key(tab), JSON.stringify(closed));
    } catch {
      // blocked storage: the fold lasts until the window closes
    }
    setOpen(!open);
  };
  return [open, toggle];
}
