import { useCallback, useEffect, useState } from "react";
import type { Tab } from "./TabBar";

export type TabLayout = "horizontal" | "vertical" | "dock";

const LAYOUT_KEY = "canto.tabLayout";
const PINNED_KEY = "canto.railPinned";

/** Which heading a tab sits under in the vertical bar; Ajustes has none and stays at the bottom. */
export type TabGroup = "day" | "code" | "explore";

export const TAB_GROUP: Partial<Record<Tab, TabGroup>> = {
  home: "day", tasks: "day", gtasks: "day", routines: "day", planner: "day", notes: "day", clipboard: "day", agenda: "day",
  github: "code", gitlab: "code", status: "code", agents: "code",
  models: "explore", activity: "explore", gmail: "day", gdrive: "day", contacts: "day", weather: "explore", map: "explore", market: "explore", system: "explore", dev: "explore", steam: "explore", reads: "explore",
};

/** Anything but a saved "vertical" or "dock" is horizontal: the bar people already know. */
export function parseLayout(raw: string | null): TabLayout {
  return raw === "vertical" || raw === "dock" ? raw : "horizontal";
}

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or a full disk: the choice lasts until the window closes.
  }
}

/** Other windows of the app that read the layout (the forge view shows tabs the same way) hear a change at once. */
const CHANGED = "canto:tablayout";

export function useTabLayout() {
  const [layout, setLayoutState] = useState<TabLayout>(() => parseLayout(read(LAYOUT_KEY)));
  const [pinned, setPinnedState] = useState(() => read(PINNED_KEY) === "1");
  useEffect(() => {
    const sync = () => {
      setLayoutState(parseLayout(read(LAYOUT_KEY)));
      setPinnedState(read(PINNED_KEY) === "1");
    };
    window.addEventListener(CHANGED, sync);
    return () => window.removeEventListener(CHANGED, sync);
  }, []);
  const setLayout = useCallback((next: TabLayout) => {
    setLayoutState(next);
    write(LAYOUT_KEY, next);
    window.dispatchEvent(new Event(CHANGED));
  }, []);
  const setPinned = useCallback((next: boolean) => {
    setPinnedState(next);
    write(PINNED_KEY, next ? "1" : "0");
    window.dispatchEvent(new Event(CHANGED));
  }, []);
  return { layout, setLayout, pinned, setPinned } as const;
}
