import { useSyncExternalStore } from "react";
import type { Tab } from "../../shell/TabBar";
import { hideNewTabs, knownTabs, parseHidden } from "../../shell/tabs";
import { SKINS, type SkinId } from "../../lib/theme";

const KEY = "canto.profiles";
const ACTIVE_KEY = "canto.profileActive";
export const MAX_PROFILES = 8;
export const MAX_NAME = 24;

/** A named setup: which tabs show, the skin, and whether alerts are silenced, with the Wi-Fi network that switches to it. */
export type Profile = { id: string; name: string; hidden: Tab[]; skin: SkinId; dnd: boolean; wifi: string };

/** Profiles saved before they recorded the tabs they knew could already choose any tab but these. */
const ADDED_SINCE: Tab[] = ["gtasks"];

/** A tab that starts hidden and shipped after the profile was saved stays hidden in it, instead of popping up when it is applied. */
function readHidden(hidden: unknown, known: unknown): Tab[] {
  const seen = Array.isArray(known) ? known : knownTabs().filter((id) => !ADDED_SINCE.includes(id));
  return parseHidden(JSON.stringify(hideNewTabs(parseHidden(JSON.stringify(Array.isArray(hidden) ? hidden : [])), JSON.stringify(seen))));
}

const cleanName = (s: unknown) => (typeof s === "string" ? s.trim().slice(0, MAX_NAME) : "");

/** Reads what was saved, dropping anything malformed: a bad entry never blocks the others or the app. */
export function parseProfiles(raw: string | null): Profile[] {
  let list: unknown;
  try {
    list = raw === null ? [] : JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set<string>();
  const out: Profile[] = [];
  for (const p of list as Record<string, unknown>[]) {
    const id = typeof p?.id === "string" ? p.id : "";
    const name = cleanName(p?.name);
    if (!id || !name || seen.has(id) || out.length >= MAX_PROFILES) continue;
    seen.add(id);
    out.push({
      id,
      name,
      hidden: readHidden(p.hidden, p.known),
      skin: SKINS.some((s) => s.id === p.skin) ? (p.skin as SkinId) : "padrao",
      dnd: p.dnd === true,
      wifi: typeof p.wifi === "string" ? p.wifi.trim().slice(0, 64) : "",
    });
  }
  return out;
}

/** The profile bound to this network, by exact name (any case). No network, or an empty binding, never matches. */
export function profileForWifi(list: Profile[], ssid: string | null): Profile | null {
  const name = ssid?.trim().toLowerCase();
  return name ? (list.find((p) => p.wifi !== "" && p.wifi.toLowerCase() === name) ?? null) : null;
}

export function newProfile(name: string, from: Pick<Profile, "hidden" | "skin" | "dnd">, wifi = ""): Profile {
  return { id: `p${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: cleanName(name), wifi: wifi.trim().slice(0, 64), ...from };
}

/** The list and which profile is in effect, in localStorage like the tab and skin choices they bundle. */
export function createProfileStore() {
  let list = parseProfiles(localStorage.getItem(KEY));
  let active = localStorage.getItem(ACTIVE_KEY);
  const listeners = new Set<() => void>();
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.map((p) => ({ ...p, known: knownTabs() }))));
      if (active && list.some((p) => p.id === active)) localStorage.setItem(ACTIVE_KEY, active);
      else localStorage.removeItem(ACTIVE_KEY);
    } catch {
      // Private mode or a full disk: the profiles last until the window closes.
    }
    listeners.forEach((l) => l());
  };
  return {
    subscribe(l: () => void) {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    list: () => list,
    active: () => (list.some((p) => p.id === active) ? active : null),
    add(p: Profile): boolean {
      if (!p.name || list.length >= MAX_PROFILES) return false;
      list = [...list, p];
      save();
      return true;
    },
    update(id: string, patch: Partial<Pick<Profile, "name" | "wifi">>) {
      list = list.map((p) => (p.id === id ? { ...p, name: patch.name !== undefined ? cleanName(patch.name) || p.name : p.name, wifi: patch.wifi !== undefined ? patch.wifi.trim().slice(0, 64) : p.wifi } : p));
      save();
    },
    remove(id: string) {
      list = list.filter((p) => p.id !== id);
      save();
    },
    setActive(id: string | null) {
      active = id;
      save();
    },
  };
}

export const profileStore = createProfileStore();

export function useProfiles() {
  const list = useSyncExternalStore(profileStore.subscribe, profileStore.list);
  const active = useSyncExternalStore(profileStore.subscribe, profileStore.active);
  return { list, active };
}
