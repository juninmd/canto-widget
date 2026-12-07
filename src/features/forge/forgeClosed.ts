const KEY = "canto.forge.closedSections";

/** Sections the user folded, as "forge:section": every list starts open, so nothing hides until asked. */
export function loadClosed(): Set<string> {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return new Set(Array.isArray(raw) ? raw.filter((k): k is string => typeof k === "string") : []);
  } catch {
    return new Set();
  }
}

/** Flips one section and returns the new set; a blocked storage only forgets the fold on reload. */
export function toggleClosed(closed: Set<string>, key: string): Set<string> {
  const next = new Set(closed);
  if (!next.delete(key)) next.add(key);
  try {
    localStorage.setItem(KEY, JSON.stringify([...next]));
  } catch {
    /* the fold lasts until the tab reloads */
  }
  return next;
}
