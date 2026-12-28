import type { Arrangement, Widget, WidgetContext, WidgetItem, WidgetsConfig } from "../../lib/api";
import { CONTEXTS } from "../widgets/catalog";

/** Same limits as Rust, which drops what is over them. */
export const MAX_WIDGETS = 12;
export const MAX_ARRANGEMENTS = 12;
export const NAME_MAX = 24;

/** Lowercase letters and digits only: it is part of the window's name. */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `w${Array.from(bytes, (b) => (b % 36).toString(36)).join("")}`;
}

export const current = (cfg: WidgetsConfig): Arrangement => cfg.arrangements.find((a) => a.id === cfg.current) ?? cfg.arrangements[0];

const edit = (cfg: WidgetsConfig, widgets: (list: Widget[]) => Widget[]): WidgetsConfig => {
  const id = current(cfg).id;
  return { ...cfg, arrangements: cfg.arrangements.map((a) => (a.id === id ? { ...a, widgets: widgets(a.widgets) } : a)) };
};

type Spot = Pick<Widget, "x" | "y">;
/** Corners first, the middle of the screen last: that is where the work is. */
const SPOTS: Spot[] = [[1, 0], [1, 0.5], [1, 1], [0, 0], [0, 0.5], [0, 1], [0.5, 0], [0.5, 1], [0.5, 0.5]].map(([x, y]) => ({ x, y }));
/** Rough share of the screen each format takes; enough to tell a taken corner from a free one. */
export const SHARE = { pill: { w: 0.14, h: 0.05 }, card: { w: 0.18, h: 0.3 } };

function overlap(a: Spot & Pick<Widget, "format">, b: Spot & Pick<Widget, "format">): number {
  const along = (axis: "x" | "y", side: "w" | "h") => {
    const [sa, sb] = [SHARE[a.format][side], SHARE[b.format][side]];
    const [pa, pb] = [a[axis] * (1 - sa), b[axis] * (1 - sb)];
    return Math.max(0, Math.min(pa + sa, pb + sb) - Math.max(pa, pb));
  };
  return along("x", "w") * along("y", "h");
}

/** The first free place on the monitor, or the least crowded one. */
export function freeSpot(widgets: Widget[], monitor: string | null, format: Widget["format"]): Spot {
  const near = widgets.filter((w) => w.on && w.monitor === monitor);
  const crowd = (s: Spot) => near.reduce((sum, w) => sum + overlap({ ...s, format }, w), 0);
  return SPOTS.reduce((best, s) => (crowd(s) < crowd(best) ? s : best));
}

export function widgetOf(context: WidgetContext, more: Partial<Widget> = {}): Widget {
  return {
    id: newId(), context, name: "", items: [...CONTEXTS[context].start], format: "card", monitor: null, x: 0, y: 0, top: true,
    scale: 100, opacity: 100, locked: false, hover: true, hide_fullscreen: true, on: true, ...more,
  };
}

export function add(cfg: WidgetsConfig, context: WidgetContext): { cfg: WidgetsConfig; id: string } | null {
  const list = current(cfg).widgets;
  if (list.length >= MAX_WIDGETS) return null;
  const widget = widgetOf(context, freeSpot(list, null, "card"));
  return { cfg: edit(cfg, (l) => [...l, widget]), id: widget.id };
}

/** `name` is what the copy is called, already in the reader's language. */
export function duplicate(cfg: WidgetsConfig, id: string, name: string): { cfg: WidgetsConfig; id: string } | null {
  const list = current(cfg).widgets;
  const source = list.find((w) => w.id === id);
  if (!source || list.length >= MAX_WIDGETS) return null;
  const copy = { ...source, id: newId(), name: Array.from(name).slice(0, NAME_MAX).join(""), locked: false, on: true, ...freeSpot(list, source.monitor, source.format) };
  return { cfg: edit(cfg, (l) => [...l, copy]), id: copy.id };
}

export const remove = (cfg: WidgetsConfig, id: string) => edit(cfg, (l) => l.filter((w) => w.id !== id));
export const replace = (cfg: WidgetsConfig, widget: Widget) => edit(cfg, (l) => l.map((w) => (w.id === widget.id ? widget : w)));

/** The widgets of now under another name; from then on each set changes alone. */
export function saveAs(cfg: WidgetsConfig, name: string): WidgetsConfig {
  return adopt(cfg, name, current(cfg).widgets.map((w) => ({ ...w, items: [...w.items] })));
}

export function adopt(cfg: WidgetsConfig, name: string, widgets: Widget[]): WidgetsConfig {
  if (cfg.arrangements.length >= MAX_ARRANGEMENTS) return cfg;
  const id = newId();
  return { current: id, arrangements: [...cfg.arrangements, { id, name: name.trim(), widgets }] };
}

export function removeArrangement(cfg: WidgetsConfig, id: string): WidgetsConfig {
  const rest = cfg.arrangements.filter((a) => a.id !== id);
  if (rest.length === 0) return cfg;
  return { current: cfg.current === id ? rest[0].id : cfg.current, arrangements: rest };
}

/** Puts back what `before` had and `now` lost, and leaves alone what changed since. */
export function restore(now: WidgetsConfig, before: WidgetsConfig): WidgetsConfig {
  const lost = <T extends { id: string }>(list: T[], old: T[]) => {
    const next = [...list];
    old.forEach((x, i) => next.some((y) => y.id === x.id) || next.splice(i, 0, x));
    return next;
  };
  const was = current(before);
  const arrangements = lost(now.arrangements, before.arrangements).map((a) => (a.id === was.id ? { ...a, widgets: lost(a.widgets, was.widgets) } : a));
  return { current: was.id, arrangements };
}

export type TemplateId = "work" | "meeting" | "focus" | "single";
const at = (x: number, y: number, more: Partial<Widget> = {}) => ({ x, y, ...more });
const pill = (x: number, y: number, items?: WidgetItem[]): Partial<Widget> => ({ x, y, format: "pill", ...(items && { items }) });

/** Ready-made sets to start from. */
export const TEMPLATES: Record<TemplateId, () => Widget[]> = {
  work: () => [
    widgetOf("day", at(0, 0)),
    widgetOf("code", at(0, 1)),
    widgetOf("agents", pill(0.5, 0)),
    widgetOf("pc", at(1, 0, { top: false })),
    widgetOf("jot", at(1, 1)),
    widgetOf("music", pill(0.5, 1)),
  ],
  meeting: () => [widgetOf("day", pill(0.5, 0, ["event", "agenda"])), widgetOf("jot", at(1, 1, { items: ["capture"] }))],
  focus: () => [widgetOf("day", pill(1, 0, ["focus", "tasks"])), widgetOf("music", { ...pill(1, 1), opacity: 70 })],
  single: () => [widgetOf("blank", pill(0.5, 0, ["clock", "cpu", "weather", "event", "reviews"]))],
};

/** Moves an item one place; the ends stay put. */
export function moveItem(items: WidgetItem[], item: WidgetItem, by: -1 | 1): WidgetItem[] {
  const from = items.indexOf(item);
  const to = from + by;
  if (from < 0 || to < 0 || to >= items.length) return items;
  const next = [...items];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}
