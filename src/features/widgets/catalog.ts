import type { Widget, WidgetContext, WidgetItem } from "../../lib/api";
import { t } from "../../i18n";

type Context = { tint: string; /** Switched on in a new widget. */ start: WidgetItem[]; items: WidgetItem[] };

/** What each subject offers. A widget can also take items from the others. */
export const CONTEXTS: Record<WidgetContext, Context> = {
  day: { tint: "var(--color-cat-meet)", start: ["event", "agenda", "tasks"], items: ["event", "agenda", "tasks", "focus"] },
  code: { tint: "var(--color-cat-chat)", start: ["reviews", "prs", "health"], items: ["reviews", "prs", "main", "health"] },
  agents: { tint: "var(--color-warn)", start: ["sessions", "usage"], items: ["sessions", "usage"] },
  pc: { tint: "var(--color-accent)", start: ["cpu", "memory", "network"], items: ["cpu", "memory", "network", "disk", "gpu", "temp", "battery"] },
  dev: { tint: "var(--color-cat-docs)", start: ["ports", "docker", "git"], items: ["ports", "docker", "git"] },
  inbox: { tint: "var(--color-cat-games)", start: ["gmail", "mentions", "notices"], items: ["gmail", "mentions", "notices"] },
  outside: { tint: "var(--color-cat-web)", start: ["weather", "hours", "market"], items: ["weather", "hours", "market", "traffic"] },
  music: { tint: "var(--color-cat-games)", start: ["music"], items: ["music"] },
  jot: { tint: "var(--color-ok)", start: ["capture", "clips"], items: ["capture", "clips"] },
  blank: { tint: "var(--color-cat-other)", start: ["clock"], items: ["clock"] },
};

export const CONTEXT_IDS = Object.keys(CONTEXTS) as WidgetContext[];
export const ITEM_IDS = CONTEXT_IDS.flatMap((c) => CONTEXTS[c].items);

const HOME = Object.fromEntries(CONTEXT_IDS.flatMap((c) => CONTEXTS[c].items.map((i) => [i, c]))) as Record<WidgetItem, WidgetContext>;
export const contextOf = (item: WidgetItem): WidgetContext => HOME[item];

/** The tab of the main window that has the rest of an item. */
export const ITEM_TAB: Record<WidgetItem, string> = {
  event: "agenda", agenda: "agenda", focus: "tasks", tasks: "tasks", reviews: "github", prs: "github", main: "github", health: "status",
  sessions: "agents", usage: "agents", cpu: "system", memory: "system", gpu: "system", temp: "system", network: "system", disk: "system",
  battery: "system", ports: "dev", docker: "dev", git: "dev", gmail: "gmail", mentions: "home", notices: "agenda", weather: "weather",
  hours: "weather", market: "market", traffic: "map", music: "agenda", capture: "tasks", clips: "clipboard", clock: "agenda",
};

/** Items that say nothing with the vault locked. */
export const PRIVATE: ReadonlySet<WidgetItem> = new Set<WidgetItem>([
  "event", "agenda", "focus", "tasks", "reviews", "prs", "main", "sessions", "usage", "ports", "docker", "git", "gmail", "mentions", "notices", "traffic", "capture", "clips",
]);

export const nameOf = (w: Pick<Widget, "name" | "context">): string => w.name || t(`widgets.context.${w.context}`);
