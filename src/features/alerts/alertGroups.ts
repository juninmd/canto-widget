import type { AgendaItem } from "../../lib/api";
import { kindOf, toneOf, type Tone } from "./alerts";

export type Provider = "github" | "gitlab" | "calendar" | "other";
export const PROVIDER_ORDER: Provider[] = ["github", "gitlab", "calendar", "other"];

export type PrRef = { provider: "github" | "gitlab"; repo: string; number: number; key: string; short: string };

/** `owner/repo/pull/N` (GitHub) or `group/project/-/merge_requests/N` (GitLab); anything else is not a PR. */
export function prRefOf(link: string | undefined): PrRef | null {
  if (!link) return null;
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const gl = url.pathname.match(/^\/(.+?)\/-\/merge_requests\/(\d+)/);
  if (gl) return { provider: "gitlab", repo: gl[1]!, number: Number(gl[2]), key: `gitlab:${gl[1]}!${gl[2]}`, short: `${gl[1]!.split("/").pop()}!${gl[2]}` };
  const gh = url.pathname.match(/^\/([^/]+\/[^/]+)\/pull\/(\d+)/);
  if (gh) return { provider: "github", repo: gh[1]!, number: Number(gh[2]), key: `github:${gh[1]}#${gh[2]}`, short: `${gh[1]!.split("/")[1]}#${gh[2]}` };
  return null;
}

/** Where an alert comes from: forge alerts by their link, calendar ones by kind, everything else is the app's own. */
export function providerOf(e: AgendaItem): Provider {
  const kind = kindOf(e);
  if (kind === "meeting" || kind === "invite") return "calendar";
  if (kind === "pr" || kind === "mention") {
    const ref = prRefOf(e.link);
    if (ref) return ref.provider;
    return e.tag === "gitlab" || /gitlab/i.test(e.link ?? "") ? "gitlab" : "github";
  }
  return "other";
}

/** 2 asks for action now, 1 wants a decision, 0 is only news; the stack keeps the first two on screen. */
export function priorityOf(e: AgendaItem): 0 | 1 | 2 {
  const tone = toneOf(e);
  if (tone === "danger") return 2;
  if (tone === "warn") return 1;
  const kind = kindOf(e);
  if (kind === "pr") return ["assigned", "comment", "reply", "review"].includes(e.tag ?? "") ? 1 : 0;
  if (kind === "mention" || kind === "invite" || kind === "task") return 1;
  if (kind === "meeting") return 2;
  return tone === "muted" ? 0 : 1;
}

/** What a newer event of the same PR makes obsolete: green CI clears a red one, an approval clears requested changes, a merge clears all. */
const RESOLVES: Record<string, string[]> = {
  "ci-pass": ["ci"],
  ready: ["ci", "conflict", "changes", "stalled"],
  approved: ["changes", "stalled"],
  merged: ["ci", "ci-pass", "conflict", "changes", "stalled", "ready", "approved", "assigned", "review", "comment", "reply", "updates", "others"],
};

/** Ids of earlier events that a later event of the same PR settled. `events` come oldest first. */
export function resolvedIds(events: AgendaItem[]): Set<string> {
  const done = new Set<string>();
  events.forEach((later, i) => {
    const clears = RESOLVES[later.tag ?? ""];
    if (!clears || kindOf(later) !== "pr") return;
    events.slice(0, i).forEach((e) => kindOf(e) === "pr" && clears.includes(e.tag ?? "") && done.add(e.id));
  });
  return done;
}

export type AlertCardData = {
  id: string;
  provider: Provider;
  ref: PrRef | null;
  /** Newest first: the timeline of this PR (or the single alert). */
  events: AgendaItem[];
  /** Events still asking for something; settled ones stay in the timeline, struck. */
  open: AgendaItem[];
  /** The event the card is about: the most urgent open one, else the newest. */
  head: AgendaItem;
  tone: Tone;
  priority: 0 | 1 | 2;
};

export const TONES: Tone[] = ["danger", "warn", "accent", "muted"];

/** One card per GitHub PR (mentions of the same PR join its timeline); every other alert is its own card. */
export function buildCards(items: AgendaItem[]): AlertCardData[] {
  const buckets = new Map<string, AgendaItem[]>();
  items.forEach((e) => {
    const kind = kindOf(e);
    const ref = kind === "pr" || kind === "mention" ? prRefOf(e.link) : null;
    // GitLab alerts are not folded into a per-MR timeline: each one stays its own card.
    const key = ref && ref.provider === "github" ? ref.key : `alert:${e.id}`;
    buckets.set(key, [...(buckets.get(key) ?? []), e]);
  });
  const cards = [...buckets.entries()].map(([key, oldestFirst]): AlertCardData => {
    const settled = resolvedIds(oldestFirst);
    const open = oldestFirst.filter((e) => !settled.has(e.id)).reverse();
    const events = [...oldestFirst].reverse();
    const pool = open.length ? open : events;
    const head = pool.reduce((best, e) => (priorityOf(e) > priorityOf(best) ? e : best), pool[0]!);
    const tone = TONES.find((t) => pool.some((e) => toneOf(e) === t)) ?? "accent";
    return { id: key, provider: providerOf(head), ref: prRefOf(head.link), events, open, head, tone, priority: priorityOf(head) };
  });
  const rank = (c: AlertCardData) => TONES.indexOf(c.tone);
  return cards.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map(({ c }) => c);
}

/** Providers present; the group holding the worst card comes first, ties keep the fixed order. A GitHub card never joins a calendar group. */
export function byProvider(cards: AlertCardData[]): { provider: Provider; cards: AlertCardData[] }[] {
  const worst = (list: AlertCardData[]) => Math.min(...list.map((c) => TONES.indexOf(c.tone)));
  return PROVIDER_ORDER.map((provider, order) => ({ provider, order, cards: cards.filter((c) => c.provider === provider) }))
    .filter((g) => g.cards.length > 0)
    .sort((a, b) => worst(a.cards) - worst(b.cards) || a.order - b.order)
    .map(({ provider, cards: list }) => ({ provider, cards: list }));
}

/** The stack shows this many cards that need a person; the rest wait in the tray. */
export const STACK_CAP = 3;

/** Cards that ask for action (at most the cap), the ones waiting behind them, the purely informative ones (the tray), and the settled ones. */
export function splitStack(cards: AlertCardData[]): { shown: AlertCardData[]; queued: AlertCardData[]; info: AlertCardData[]; gone: AlertCardData[] } {
  const live = cards.filter((c) => c.open.length > 0);
  const acting = live.filter((c) => c.priority >= 1);
  return {
    shown: acting.slice(0, STACK_CAP),
    queued: acting.slice(STACK_CAP),
    info: live.filter((c) => c.priority === 0),
    gone: cards.filter((c) => c.open.length === 0),
  };
}

/** A calendar event, to join or to answer. */
export const isEvent = (c: AlertCardData) => ["meeting", "invite"].includes(kindOf(c.head));
/** Cards with a text to read get a wider pane and can be enlarged. */
export const readsWide = (c: AlertCardData) => !!c.ref || isEvent(c);
