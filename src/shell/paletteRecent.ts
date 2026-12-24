/** The last actions run from the palette, most recent first; kept with the other `canto.*` choices. */
export const RECENT_KEY = "canto.palette.recent";
export const RECENT_LIMIT = 5;

/** Accepts only unique non-empty ids, capped at RECENT_LIMIT; corrupt or missing storage reads as empty. */
export function parseRecent(raw: string | null): string[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const ids: string[] = [];
    for (const id of parsed) {
      if (typeof id !== "string" || !id || ids.includes(id)) continue;
      ids.push(id);
      if (ids.length === RECENT_LIMIT) break;
    }
    return ids;
  } catch {
    return [];
  }
}

export function loadRecent(): string[] {
  try {
    return parseRecent(localStorage.getItem(RECENT_KEY));
  } catch {
    return [];
  }
}

/** Moves `id` to the front, dropping it from its old place; storage failures leave memory-only history unusable. */
export function rememberRecent(id: string): string[] {
  const next = [id, ...loadRecent().filter((x) => x !== id)].slice(0, RECENT_LIMIT);
  try {
    const raw = JSON.stringify(next);
    if (localStorage.getItem(RECENT_KEY) !== raw) localStorage.setItem(RECENT_KEY, raw);
  } catch {
    // No storage: the palette still runs the command, it just cannot remember it.
  }
  return next;
}
