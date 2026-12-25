import { createElement, lazy, type ComponentType } from "react";

type Loader<P> = () => Promise<{ default: ComponentType<P> }>;

/** `lazy` always suspends once, even with the chunk cached, and React then holds the content back ~300 ms behind the
 * skeleton. Once a chunk has loaded (preloaded on idle or opened before) the tab renders directly. */
function lazyTab<P extends object>(load: Loader<P>): ComponentType<P> & { preload: () => Promise<unknown> } {
  let loaded: ComponentType<P> | null = null;
  let pending: Promise<{ default: ComponentType<P> }> | null = null;
  const fetchOnce = () => (pending ??= load().then((m) => ((loaded = m.default), m)));
  const Lazy = lazy(fetchOnce);
  const Tab = (props: P) => createElement(loaded ?? (Lazy as ComponentType<P>), props);
  return Object.assign(Tab, { preload: () => fetchOnce().catch(() => (pending = null)) });
}

// Tabs off the default bar (or rarely opened) split out of the startup chunk, which only parses the four daily ones.
export const SettingsTab = lazyTab(() => import("../features/settings/SettingsTab"));
export const GithubTab = lazyTab(() => import("../features/forge/GithubTab"));
export const GitlabTab = lazyTab(() => import("../features/forge/GitlabTab"));
export const SteamTab = lazyTab(() => import("../features/steam/SteamTab"));
export const WeatherTab = lazyTab(() => import("../features/weather/WeatherTab"));
export const MapTab = lazyTab(() => import("../features/map/MapTab"));
export const ReadsTab = lazyTab(() => import("../features/reads/ReadsTab"));
export const MarketTab = lazyTab(() => import("../features/market/MarketTab"));
export const SystemTab = lazyTab(() => import("../features/system/SystemTab"));
export const DevTab = lazyTab(() => import("../features/dev/DevTab"));
export const GmailTab = lazyTab(() => import("../features/google/GmailTab"));
export const GoogleTasksTab = lazyTab(() => import("../features/google/GoogleTasksTab"));
export const GDriveTab = lazyTab(() => import("../features/google/GDriveTab"));
export const ContactsTab = lazyTab(() => import("../features/contacts/ContactsTab"));
export const StatusTab = lazyTab(() => import("../features/status/StatusTab"));
export const AgentsTab = lazyTab(() => import("../features/agents/AgentsTab"));
export const PlannerTab = lazyTab(() => import("../features/planner/PlannerTab"));
export const RoutinesTab = lazyTab(() => import("../features/routines/RoutinesTab"));
export const ModelsTab = lazyTab(() => import("../features/models/ModelsTab"));
export const ActivityTab = lazyTab(() => import("../features/activity/ActivityTab"));

/** Warms every tab chunk one at a time once the window is idle, so the first click on a tab skips the skeleton. */
export function preloadTabs(): () => void {
  let stopped = false;
  const queue = [SettingsTab, GithubTab, GitlabTab, SteamTab, AgentsTab, RoutinesTab, PlannerTab, WeatherTab, MapTab, ReadsTab, MarketTab, SystemTab, DevTab, GmailTab, GoogleTasksTab, GDriveTab, ContactsTab, StatusTab, ModelsTab, ActivityTab].map((tab) => tab.preload);
  const next = () => {
    const load = queue.shift();
    if (!load || stopped) return;
    void load().finally(() => schedule(next));
  };
  let id = 0;
  const idle = typeof requestIdleCallback === "function";
  const schedule = (fn: () => void) => {
    id = idle ? requestIdleCallback(fn, { timeout: 4000 }) : (setTimeout(fn, 300) as unknown as number);
  };
  schedule(() => schedule(next));
  return () => {
    stopped = true;
    if (idle) cancelIdleCallback(id);
    else clearTimeout(id);
  };
}
