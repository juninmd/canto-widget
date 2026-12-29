import type { AgentsView } from "./agents";
import { invoke } from "@tauri-apps/api/core";
import type { WeatherCondition } from "./weather";

export type StripItem =
  | "clock" | "cpu" | "memory" | "gpu" | "temp" | "disk" | "network" | "battery" | "tasks" | "weather" | "event"
  | "reviews" | "notices" | "health" | "market";
export const STRIP_ITEMS: readonly StripItem[] = [
  "clock", "cpu", "memory", "gpu", "temp", "disk", "network", "battery", "tasks", "weather", "event", "reviews", "notices", "health", "market",
];
export type ToggleShortcutInfo = { accelerator: string; default: string };
export type BarAgendaConfig = { enabled: boolean; count: number };
export type StripConfig = {
  enabled: boolean;
  edge: "top" | "bottom";
  /** One thing at a time, growing into the day; or every item in a row. */
  mode?: "one" | "all";
  /** In the user's order. */
  items: StripItem[];
  monitor?: string | null;
  density: "compact" | "comfortable";
  labels: boolean;
  icons: boolean;
  /** 40 to 100. */
  opacity: number;
  charts: boolean;
  /** Where along the edge the pill sits. */
  align: "start" | "center" | "end";
  /** Where the user dragged the pill: its center as 0 to 1 of the screen width; wins over `align`. */
  pos?: number | null;
  /** Where it was dragged away from the edge, as 0 to 1 of the screen height; empty keeps it on the edge. */
  pos_y?: number | null;
  /** Above the other windows; off keeps it behind them. Absent in older backends. */
  top?: boolean;
  /** Pixels between the pill and the edge, 0 to 64. */
  gap: number;
  /** Zoom in %, 80 to 140. */
  scale: number;
  surface: "solid" | "glass" | "outline";
  dividers: boolean;
  /** Seconds between readings, 1 to 30. */
  refresh: number;
  /** Details open on hover; off means a click only. */
  hover: boolean;
  /** Off keeps the pill over full-screen apps. */
  hide_fullscreen: boolean;
  /** Columns of cards in the details. */
  columns: 1 | 2;
  /** The track playing in another program, when nothing is more urgent; absent in older backends. */
  music?: boolean;
  /** The bird that tells how the CI, the services and the PRs are; absent in older backends. */
  canary?: boolean;
  /** What the bird helps with; absent in older backends. */
  helper?: HelperConfig;
  /** The pill lists the pending alerts in the pop-up's place; absent in older backends. */
  alerts?: boolean;
};
/** `line`: a phrase in the numbers' place; `pose`: only the drawing changes. */
export type HelperConfig = {
  name: string;
  voice: "line" | "pose";
  next: boolean;
  drop: boolean;
  pause: boolean;
  rain: boolean;
  birthday: boolean;
  close: boolean;
  ci: boolean;
  /** Local hour the day is summed up from. */
  day_end: number;
};
/** A task that fits before the next event; `left_min` is what is left of its estimate. */
export type HelperPick = { id: string; title: string; left_min: number | null; estimate_min: number | null; tracked_secs: number; high: boolean; late: boolean };
/** The rain over an appointment with an address; `from` and `to` are "HH:MM". */
export type HelperRain = { title: string; place: string; start_ms: number; from: string; to: string; chance: number };
export type HelperView = {
  /** "YYYY-MM-DD". */
  day: string;
  next: HelperPick[];
  free_until: number | null;
  pause_since: number | null;
  rain: HelperRain | null;
  birthdays: string[];
  close: { done: number; open: NextTask[] } | null;
};
/** Where the pill is held, in px: from its center and from its top. */
export type StripGrab = { x: number; y: number; height: number };
/** The job that keeps a main branch red; `url` is empty when its link isn't on github.com. */
export type StripBroken = { repo: string; job: string; url: string; sha: string };
export type StripCanary = {
  /** Do not disturb, the focus schedule or a meeting. */
  quiet: boolean;
  broken: StripBroken[];
  /** Repository or PR whose CI passed in the last minute. */
  passed: string | null;
  stalled: number;
  stalled_hours: number;
  /** Endpoints down. */
  down: number;
};
export type NextTask = { id: string; title: string };
/** `at` is when its e-mail arrived, in ms. */
export type StripCode = { value: string; from: string; at: number };
export type StripDayEvent = { title: string; start_ms: number; place: string; meet: boolean };
export type StripShot = { id: string; width: number; height: number };
/** What another program is playing, as the system tells it. */
export type StripTrack = { title: string; artist: string; playing: boolean; next: boolean };
export type StripSnapshot = {
  cpu: number;
  memory: number;
  disk: number | null;
  /** Bytes per second, down and up. */
  network: [number, number];
  gpu: number | null;
  temp: number | null;
  market: { symbol: string; price: number; change: number; currency: string | null } | null;
  health: { down: number; total: number };
  history: { cpu: number[]; memory: number[]; net_down: number[] } | null;
  weather: { temp: number; condition: WeatherCondition } | null;
  event: { title: string; in_min: number; meet: boolean } | null;
  /** What is left of the agenda; only with `mode: "one"`. */
  agenda?: StripDayEvent[];
  /** Sign-in code that just arrived by e-mail; under the same condition. */
  code?: StripCode | null;
  /** Image copied seconds ago; under the same condition. */
  shot?: StripShot | null;
  /** Track playing in another program; under the same condition. */
  music?: StripTrack | null;
  /** Coding agents linked with the pill on; under the same condition. */
  agents?: AgentsView | null;
  /** What the canary feels, in both modes; null with it switched off. */
  canary?: StripCanary | null;
  /** What the bird has to offer; null with it switched off or the vault locked. */
  helper?: HelperView | null;
  reviews: number;
  battery: [number, boolean] | null;
  tasks: number;
  /** First open task, offered as "Concluir" on the Tarefas card; absent in older backends and mocks. */
  next_task?: NextTask | null;
  notices: number;
};
export type WindowConfig = { position: [number, number] | null; size: [number, number] | null; always_on_top: boolean; mini: boolean; sidebar: boolean; sidebar_side?: "left" | "right"; sidebar_monitor?: string | null; alert_side?: "left" | "right"; alert_monitor?: string | null };

export const windowApi = {
  /** Moves with the desktop wallpaper; null when there is none to read. */
  wallpaperStamp: () => invoke<string | null>("wallpaper_stamp"),
  wallpaperRead: () => invoke<ArrayBuffer>("wallpaper_read"),
  windowConfig: () => invoke<WindowConfig>("window_config"),
  windowSetAlwaysOnTop: (enabled: boolean) => invoke<void>("window_set_always_on_top", { enabled }),
  windowReset: () => invoke<void>("window_reset"),
  windowMiniSet: (enabled: boolean) => invoke<void>("window_mini_set", { enabled }),
  windowSidebarSet: (enabled: boolean) => invoke<void>("window_sidebar_set", { enabled }),
  windowSidebarTarget: (side: "left" | "right", monitor: string | null) => invoke<void>("window_sidebar_target", { side, monitor }),
  alertPlacementSet: (side: "left" | "right", monitor: string | null) => invoke<void>("alert_placement_set", { side, monitor }),
  windowMaxSet: (enabled: boolean) => invoke<void>("window_max_set", { enabled }),
  windowMaxGet: () => invoke<boolean>("window_max_get"),
  windowMiniResize: (width: number, height: number) => invoke<void>("window_mini_resize", { width, height }),
  stripConfigGet: () => invoke<StripConfig>("strip_config_get"),
  stripConfigSet: (config: StripConfig) => invoke<StripConfig>("strip_config_set", { config }),
  stripSnapshot: () => invoke<StripSnapshot>("strip_snapshot"),
  stripResize: (width: number, height: number) => invoke<void>("strip_resize", { width, height }),
  /** Rust writes the code to the clipboard and takes it off the pill. */
  gmailCodeCopy: () => invoke<void>("gmail_code_copy"),
  stripMusic: (act: "toggle" | "next") => invoke<void>("strip_music", { act }),
  stripJoin: () => invoke<void>("strip_join"),
  /** `grab`: where the pill was held, in px from its center. The drop (`commit`) saves the place. */
  stripDrag: (grab: StripGrab, commit: boolean) => invoke<void>("strip_drag", { ...grab, commit }),
  stripFocus: (on: boolean) => invoke<void>("strip_focus", { on }),
  stripMonitors: () => invoke<string[]>("strip_monitors"),
  toggleShortcutGet: () => invoke<ToggleShortcutInfo>("toggle_shortcut_get"),
  /** Empty text restores the default; Rust refuses a shortcut with no modifier or one another app owns. */
  toggleShortcutSet: (accelerator: string) => invoke<ToggleShortcutInfo>("toggle_shortcut_set", { accelerator }),
  barAgendaGet: () => invoke<BarAgendaConfig>("bar_agenda_get"),
  barAgendaSet: (config: BarAgendaConfig) => invoke<BarAgendaConfig>("bar_agenda_set", { config }),
  fullscreenHoldGet: () => invoke<boolean>("fullscreen_hold_get"),
  fullscreenHoldSet: (enabled: boolean) => invoke<boolean>("fullscreen_hold_set", { enabled }),
};
