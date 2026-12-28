import { LOCALE, t } from "../../i18n";
import type { AgentsView, TrafficView, WidgetItem, WidgetsFeed } from "../../lib/api";
import { levelOfUse, meterLabel, shortName, topMeter } from "../agents/usage";
import { currencySign, quoteGlyph, quoteLabel, signedPercent } from "../market/market";
import { focusSecs, type SharedFocus } from "../strip/sharedFocus";
import { inLabel, levelOf, pillText, clock } from "../strip/stripModel";
import { rate } from "../system/system";
import { clock as timer } from "../tasks/focus";
import { conditionKey, degrees } from "../weather/weather";
import { ITEM_TAB, PRIVATE } from "./catalog";

export type Tone = "" | "ok" | "warn" | "danger";
/** One line of a card, whatever its item: the window draws them all the same way. */
export type RowData = {
  key: string;
  /** A few characters in the left column; without it the item's icon. */
  lead?: string;
  text: string;
  /** Muted, after the text. */
  sub?: string;
  end?: string;
  tone?: Tone;
  /** Blurred in privacy mode. */
  names?: boolean;
  /** Where a click leads: a page outside, or a tab. */
  url?: string;
  tab?: string;
  /** Used %, drawn as a bar. */
  meter?: number;
  spark?: { values: number[]; max?: number };
  act?: "join" | "agents" | "unlock";
  /** Task to complete, or copied text to copy again. */
  task?: string;
  clip?: string;
};
export type RowInput = { feed: WidgetsFeed; focus: SharedFocus | null; traffic: TrafficView | null; now: number };

const row = (key: string, text: string, more: Partial<RowData> = {}): RowData => ({ key, text, ...more });
const hour = (ms: number) => clock(new Date(ms));
/** Words of ours that open a line; names of people, repositories and tasks stay as written. */
const capital = (text: string) => text.charAt(0).toLocaleUpperCase(LOCALE) + text.slice(1);
const name = (item: WidgetItem) => t(`widgets.item.${item}`);
const pct = (v: number) => `${Math.round(v)}%`;
const FROM_SLOW: Partial<Record<WidgetItem, true>> = { tasks: true, clips: true, prs: true, gmail: true, hours: true, market: true, ports: true, docker: true, git: true };

function agentRows(view: AgentsView | null | undefined, item: "sessions" | "usage"): RowData[] {
  if (!view) return [];
  if (item === "sessions") {
    return view.sessions.slice(0, 4).map((s, i) =>
      row(`${s.account}${i}`, s.project || t("agents.noProject"), {
        names: true,
        tone: s.state === "waiting" ? "warn" : "",
        ...(s.state === "waiting" ? { act: "agents" as const } : { end: t(s.state === "done" ? "widgets.done" : "agents.state.working") }),
      }),
    );
  }
  return view.accounts.slice(0, 5).map((a) => {
    const top = topMeter(a);
    if (!top) return row(a.id, shortName(a), { end: t("strip.agents.onlyNotices") });
    return row(a.id, shortName(a), { sub: meterLabel(top), meter: top.used, end: pct(top.used), tone: levelOfUse(top.used) });
  });
}

const CI: Record<string, { key: "widgets.ci.success" | "widgets.ci.failure" | "widgets.ci.running"; tone: Tone }> = {
  success: { key: "widgets.ci.success", tone: "ok" },
  failure: { key: "widgets.ci.failure", tone: "danger" },
  running: { key: "widgets.ci.running", tone: "" },
};

/** What an item has to say now; empty means nothing. */
function read(item: WidgetItem, { feed, focus, traffic, now }: RowInput): RowData[] {
  const { now: s, slow } = feed;
  const single = (more: Partial<RowData>, text = name(item)) => [row(item, text, more)];
  switch (item) {
    case "event": {
      const next = s.agenda?.[0];
      if (!next) return [];
      const min = Math.ceil((next.start_ms - now) / 60_000);
      return [row("event", next.title, { lead: hour(next.start_ms), names: true, ...(next.meet && min <= 15 ? { act: "join" } : { end: inLabel(min), tone: min <= 15 ? "warn" : "" }) })];
    }
    case "agenda":
      return (s.agenda ?? []).slice(1).map((e, i) => row(`${e.start_ms}${i}`, e.title, { lead: hour(e.start_ms), end: e.place, names: true }));
    case "focus":
      return focus ? [row("focus", focus.title, { end: timer(focusSecs(focus, now)), names: true })] : [];
    case "tasks":
      return slow.tasks.map((x) => row(x.id, x.title, { task: x.id, end: x.at ?? "", names: true }));
    case "reviews":
      return single({ end: String(s.reviews), tone: s.reviews ? "warn" : "" });
    case "prs":
      return slow.prs.map((p) => {
        const ci = p.ci ? CI[p.ci] : undefined;
        return row(p.reference, p.title, { lead: `#${p.reference.split("#").pop()}`, url: p.url, names: true, end: ci ? t(ci.key) : p.draft ? t("widgets.draft") : "", tone: ci?.tone });
      });
    case "main":
      return feed.mains.map((m) =>
        row(m.repo, m.repo.split("/").pop() ?? m.repo, {
          names: true,
          url: m.broken?.url,
          sub: m.broken?.job,
          end: t(m.broken ? "widgets.ci.failure" : m.running ? "widgets.ci.running" : "widgets.ci.success"),
          tone: m.broken ? "danger" : m.running ? "" : "ok",
        }),
      );
    case "health":
      return s.health.total ? single({ end: `${s.health.total - s.health.down}/${s.health.total}`, tone: s.health.down ? "danger" : "ok" }) : [];
    case "sessions":
    case "usage":
      return agentRows(s.agents, item);
    case "cpu":
      return single({ end: pct(s.cpu), tone: levelOf("cpu", s), spark: s.history ? { values: s.history.cpu, max: 100 } : undefined });
    case "memory":
      return single({ end: pct(s.memory), tone: levelOf("memory", s), spark: s.history ? { values: s.history.memory, max: 100 } : undefined });
    case "network":
      return single({ sub: `↑ ${rate(s.network[1])}`, end: `↓ ${rate(s.network[0])}` });
    case "disk":
      return s.disk === null ? [] : single({ meter: s.disk, end: pct(s.disk), tone: levelOf("disk", s) });
    case "gpu":
    case "temp":
    case "battery": {
      const end = pillText(item, s);
      return end === null ? [] : single({ end, tone: levelOf(item, s) });
    }
    case "ports":
      return slow.ports.map((p) => row(String(p.port), p.project, { lead: String(p.port), sub: p.name, url: `http://localhost:${p.port}` }));
    case "docker":
      return slow.docker.map((c) => row(c.name, c.name, { end: t(c.health === "bad" ? "widgets.unhealthy" : c.up ? "widgets.running" : "widgets.stopped"), tone: c.health === "bad" ? "danger" : c.up ? "ok" : "" }));
    case "git":
      return slow.git.map((g, i) => {
        const marks = [g.dirty && `±${g.dirty}`, g.ahead && `↑${g.ahead}`, g.behind && `↓${g.behind}`].filter(Boolean).join(" ");
        return row(`${g.name}${i}`, g.name, { sub: g.branch, end: marks || t("widgets.clean"), tone: marks ? "warn" : "" });
      });
    case "gmail":
      return (slow.mail?.list ?? []).map((m, i) => row(`${m.link}${i}`, m.subject || m.from, { end: m.from, url: m.link, names: true }));
    case "mentions":
      return single({ end: String(feed.mentions), tone: feed.mentions ? "warn" : "" });
    case "notices":
      return feed.alerts.map((a) => row(a.id, a.title, { names: true }));
    case "weather":
      return s.weather
        ? [row("weather", capital(t(conditionKey(s.weather.condition))), { lead: `${degrees(s.weather.temp)}°`, end: slow.hours ? `${degrees(slow.hours.min)}° / ${degrees(slow.hours.max)}°` : "" })]
        : [];
    case "hours":
      return (slow.hours?.next ?? []).slice(1, 5).map((h) => row(h.at, capital(t(conditionKey(h.condition))), { lead: h.at, sub: h.rain >= 20 ? `${h.rain}%` : "", end: `${degrees(h.temp)}°`, tone: "" }));
    case "market":
      return slow.quotes.slice(0, 4).map((q) =>
        row(q.symbol, quoteLabel(q.symbol), {
          lead: quoteGlyph(q.symbol),
          sub: `${q.currency ? `${currencySign(q.currency)} ` : ""}${q.price.toLocaleString(LOCALE, { maximumFractionDigits: q.price < 1000 ? 2 : 0 })}`,
          end: `${signedPercent(q.change)}%`,
          tone: q.change > 0 ? "ok" : q.change < 0 ? "danger" : "",
        }),
      );
    case "traffic":
      return (traffic?.reading?.routes ?? []).filter((r) => !r.error).slice(0, 4).map((r) => {
        const late = r.minutes - r.free_minutes;
        const trip = traffic?.status.trips.find((x) => x.id === r.trip)?.name ?? "";
        return row(r.trip, trip, { lead: `${r.minutes} min`, names: true, end: late > 2 ? `+${late} min` : t("widgets.flowing"), tone: late > 10 ? "danger" : late > 2 ? "warn" : "ok" });
      });
    case "clips":
      return slow.clips.slice(0, 5).map((c) => row(c.id, c.image ? t("widgets.image") : c.text, { clip: c.id, names: true }));
    case "clock":
      return [row("clock", capital(new Date(now).toLocaleDateString(LOCALE, { weekday: "long", day: "numeric", month: "long" })), { end: hour(now) })];
    default:
      return [];
  }
}

/** The lines of an item, or the one that says why there are none. */
export function rowsOf(item: WidgetItem, input: RowInput): RowData[] {
  const { locked, slow } = input.feed;
  if (locked && PRIVATE.has(item)) return [];
  const found = read(item, input);
  const tab = ITEM_TAB[item];
  if (found.length > 0) return found.map((r) => ({ tab, ...r }));
  const waiting = FROM_SLOW[item] && !slow.ready.includes(item);
  const failed = slow.failed.includes(item);
  return [{ key: `${item}-none`, text: name(item), tab, end: t(waiting ? "widgets.reading" : failed ? "widgets.failed" : "widgets.nothing") }];
}
