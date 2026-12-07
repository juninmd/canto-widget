const KEY = "canto.forge.prPins";

/** The PRs, MRs and issues the user pinned, by URL: the one key both forges and every list share. */
export function loadPins(): Set<string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter((k): k is string => typeof k === "string") : []);
  } catch {
    return new Set();
  }
}

/** Flips one item and returns the new set; a blocked storage only forgets the pins on reload. */
export function togglePin(pins: Set<string>, url: string): Set<string> {
  const next = new Set(pins);
  if (!next.delete(url)) next.add(url);
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* the pin lasts until the tab reloads */
  }
  return next;
}
