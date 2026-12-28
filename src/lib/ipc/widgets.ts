import { invoke } from "@tauri-apps/api/core";
import type { StripBroken, StripSnapshot } from "./window";
import type { WeatherCondition } from "./weather";

export type WidgetContext = "day" | "code" | "agents" | "pc" | "dev" | "inbox" | "outside" | "music" | "jot" | "blank";
export type WidgetItem =
  | "event" | "agenda" | "focus" | "tasks" | "reviews" | "prs" | "main" | "health" | "sessions" | "usage" | "cpu" | "memory" | "gpu" | "temp"
  | "network" | "disk" | "battery" | "ports" | "docker" | "git" | "gmail" | "mentions" | "notices" | "weather" | "hours" | "market" | "traffic"
  | "music" | "capture" | "clips" | "clock";

export type Widget = {
  id: string;
  context: WidgetContext;
  /** Empty means the context's own name. */
  name: string;
  /** In the user's order. */
  items: WidgetItem[];
  format: "pill" | "card";
  monitor: string | null;
  /** Share (0 to 1) of the room left around the widget. */
  x: number;
  y: number;
  /** Above the other windows; off keeps it behind them. */
  top: boolean;
  /** Zoom in %, 80 to 140. */
  scale: number;
  /** 40 to 100. */
  opacity: number;
  locked: boolean;
  /** A pill opens on hover; off means a click only. */
  hover: boolean;
  hide_fullscreen: boolean;
  on: boolean;
};
export type Arrangement = { id: string; name: string; widgets: Widget[] };
export type WidgetsConfig = { current: string; arrangements: Arrangement[] };
/**
 * `supported` is false where no app can place a window (Wayland); `peek` while all of them are in front; `home` is the
 * monitor of a widget that has none of its own.
 */
export type WidgetsView = { config: WidgetsConfig; supported: boolean; peek: boolean; home: string | null };

export type TaskLine = { id: string; title: string; at: string | null };
export type ClipLine = { id: string; text: string; image: boolean };
export type PrLine = { reference: string; title: string; url: string; draft: boolean; ci: "success" | "failure" | "running" | "none" | null };
export type HourLine = { at: string; temp: number; rain: number; condition: WeatherCondition };
export type WidgetsSlow = {
  tasks: TaskLine[];
  open_tasks: number;
  clips: ClipLine[];
  prs: PrLine[];
  mail: { unread: number; list: { from: string; subject: string; link: string }[] } | null;
  hours: { city: string; min: number; max: number; rain: number; rain_from: string | null; next: HourLine[] } | null;
  quotes: { symbol: string; price: number; change: number; currency: string | null }[];
  ports: { port: number; name: string; project: string }[];
  docker: { name: string; up: boolean; health: string }[];
  git: { name: string; branch: string; dirty: number; ahead: number; behind: number }[];
  /** Items read at least once. */
  ready: string[];
  /** Items whose last reading failed: no account, no program, no network. */
  failed: string[];
};
export type WidgetsFeed = {
  locked: boolean;
  now: StripSnapshot;
  slow: WidgetsSlow;
  mains: { repo: string; running: boolean; broken: StripBroken | null }[];
  alerts: { id: string; title: string }[];
  mentions: number;
};

export const widgetsApi = {
  widgetsGet: () => invoke<WidgetsView>("widgets_get"),
  widgetsSet: (config: WidgetsConfig) => invoke<WidgetsConfig>("widgets_set", { config }),
  /** Changes one widget and leaves the others as they are saved. */
  widgetSet: (widget: Widget) => invoke<WidgetsConfig>("widget_set", { widget }),
  widgetsFeed: () => invoke<WidgetsFeed>("widgets_feed"),
  widgetsPeek: () => invoke<boolean>("widgets_peek"),
  widgetResize: (width: number, height: number) => invoke<void>("widget_resize", { width, height }),
  /** `x` and `y`: where it is held, in px from its corner. `free` lets go of the magnet; the drop (`commit`) saves. */
  widgetDrag: (grab: { x: number; y: number }, free: boolean, commit: boolean) => invoke<void>("widget_drag", { ...grab, free, commit }),
  widgetNudge: (x: number, y: number) => invoke<void>("widget_nudge", { x, y }),
  widgetFocus: (on: boolean) => invoke<void>("widget_focus", { on }),
};
