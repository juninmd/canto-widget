import { useCallback, useState } from "react";
import { TABS, type Tab } from "./TabBar";

const KEY = "canto.tabOrder";

/** Ajustes stays the last tab whatever the order: it is the way back to every other choice. */
const MOVABLE: Tab[] = TABS.map((t) => t.id).filter((id) => id !== "settings");

/** Nothing saved, corrupt data and unknown ids (a tab removed in an update) all fall back to the shipped order. */
export function parseOrder(raw: string | null): Tab[] {
  if (raw === null) return [];
  try {
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter((id, i): id is Tab => MOVABLE.includes(id as Tab) && list.indexOf(id) === i);
  } catch {
    return [];
  }
}

/** The saved order first; a tab the order doesn't know yet (shipped after it was saved) keeps its default place after it. */
export function orderTabs<T extends { id: Tab }>(tabs: readonly T[], order: readonly Tab[]): T[] {
  const rank = (id: Tab) => {
    if (id === "settings") return Number.MAX_SAFE_INTEGER;
    const i = order.indexOf(id);
    return i === -1 ? order.length + MOVABLE.indexOf(id) : i;
  };
  return [...tabs].sort((a, b) => rank(a.id) - rank(b.id));
}

/**
 * Moves one visible tab to another visible position. Hidden tabs keep their slots, so showing one again puts it back
 * where it was instead of at the end.
 */
export function moveTab(order: readonly Tab[], visible: readonly Tab[], id: Tab, to: number): Tab[] {
  const full = orderTabs(MOVABLE.map((t) => ({ id: t })), order).map((t) => t.id);
  const shown = full.filter((t) => visible.includes(t));
  const from = shown.indexOf(id);
  if (from === -1 || to < 0 || to >= shown.length || from === to) return full;
  const next = [...shown];
  next.splice(from, 1);
  next.splice(to, 0, id);
  let k = 0;
  return full.map((t) => (visible.includes(t) ? next[k++] : t));
}

/** Each group heading in the vertical bar makes sense only while its tabs sit together; a mixed order drops the headings. */
export function groupsContiguous(groups: readonly (string | undefined)[]): boolean {
  const closed = new Set<string>();
  let current: string | undefined;
  for (const g of groups) {
    if (g === current) continue;
    if (current !== undefined) closed.add(current);
    if (g !== undefined && closed.has(g)) return false;
    current = g;
  }
  return true;
}

function load(): Tab[] {
  try {
    return parseOrder(localStorage.getItem(KEY));
  } catch {
    return [];
  }
}

export function useTabOrder() {
  const [order, setOrder] = useState<Tab[]>(load);
  const change = useCallback((next: Tab[]) => {
    const clean = parseOrder(JSON.stringify(next));
    setOrder(clean);
    try {
      // "[]" rather than removeItem: only writes reach the prefs file, and a removed key would come back from it.
      localStorage.setItem(KEY, JSON.stringify(clean));
    } catch {
      // Private mode or a full disk: the order lasts until the window closes.
    }
  }, []);
  return [order, change] as const;
}
