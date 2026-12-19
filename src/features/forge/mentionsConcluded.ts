import type { MentionRow } from "../../lib/api";

const KEY = "canto.forge.mentionsConcluded";
const MAX = 500;

/** Mention id to its timestamp when the user marked it done: a different `at` later means new activity, so it returns. */
export type Concluded = Record<string, string>;

export function loadConcluded(): Concluded {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return {};
    return Object.fromEntries(Object.entries(raw).filter((e): e is [string, string] => typeof e[1] === "string"));
  } catch {
    return {};
  }
}

function keep(map: Concluded): Concluded {
  try {
    localStorage.setItem(KEY, JSON.stringify(map));
  } catch {
    /* the choice lasts until the tab reloads */
  }
  return map;
}

/** The newest `MAX` entries stay, so the stored map never outgrows what the lists can show. */
export function conclude(map: Concluded, row: MentionRow): Concluded {
  const next = { ...map };
  delete next[row.id];
  next[row.id] = row.at;
  const ids = Object.keys(next);
  for (const old of ids.slice(0, Math.max(0, ids.length - MAX))) delete next[old];
  return keep(next);
}

export function reopen(map: Concluded, id: string): Concluded {
  const next = { ...map };
  delete next[id];
  return keep(next);
}

export const isConcluded = (map: Concluded, row: MentionRow): boolean => map[row.id] === row.at;
