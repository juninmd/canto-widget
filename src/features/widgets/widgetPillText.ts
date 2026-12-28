import { t } from "../../i18n";
import type { WidgetItem } from "../../lib/api";
import { closest, levelOfUse, noticeOf } from "../agents/usage";
import { signedPercent } from "../market/market";
import { focusSecs } from "../strip/sharedFocus";
import { clock, inLabel, levelOf, pillText, shortTitle } from "../strip/stripModel";
import { clock as timer } from "../tasks/focus";
import { PRIVATE } from "./catalog";
import type { RowInput, Tone } from "./widgetRows";

export type PillPart = { text: string; tone: Tone; names?: boolean };

/** The few characters an item takes on a pill; null when it has nothing to say. */
export function pillPart(item: WidgetItem, { feed, focus, traffic, now }: RowInput): PillPart | null {
  if (feed.locked && PRIVATE.has(item)) return null;
  const { now: s, slow } = feed;
  const part = (text: string, tone: Tone = "", names = false): PillPart => ({ text, tone, names });
  const count = (n: number) => part(String(n), n ? "warn" : "");
  switch (item) {
    case "event": {
      const next = s.agenda?.[0];
      if (!next) return null;
      const min = Math.ceil((next.start_ms - now) / 60_000);
      return part(`${shortTitle(next.title)} · ${inLabel(min)}`, min <= 5 ? "danger" : min <= 15 ? "warn" : "", true);
    }
    case "agenda": {
      const later = (s.agenda?.length ?? 0) - 1;
      return later > 0 ? part(t("widgets.later", { n: String(later) })) : null;
    }
    case "focus":
      return focus ? part(timer(focusSecs(focus, now))) : null;
    case "tasks":
      return part(String(slow.open_tasks));
    case "reviews":
      return count(s.reviews);
    case "prs": {
      const red = slow.prs.filter((p) => p.ci === "failure").length;
      return slow.prs.length ? part(red ? `${red}/${slow.prs.length}` : String(slow.prs.length), red ? "danger" : "") : null;
    }
    case "main": {
      const red = feed.mains.filter((m) => m.broken).length;
      return feed.mains.length ? part(red ? t("widgets.mainRed", { n: String(red) }) : "main ✓", red ? "danger" : "ok") : null;
    }
    case "sessions": {
      const notice = noticeOf(s.agents);
      if (!notice) return s.agents?.sessions.length ? part(String(s.agents.sessions.length)) : null;
      const waiting = notice.state === "waiting";
      return part(t(waiting ? "strip.agents.waiting" : "strip.agents.done", { project: shortTitle(notice.project || t("agents.noProject")) }), waiting ? "warn" : "", true);
    }
    case "usage": {
      const top = closest(s.agents);
      return top ? part(`${top.account.tool_name} ${Math.round(top.used)}%`, levelOfUse(top.used)) : null;
    }
    case "ports":
      return slow.ports.length ? part(slow.ports.map((p) => p.port).slice(0, 2).join(" ")) : null;
    case "docker": {
      const up = slow.docker.filter((c) => c.up).length;
      return slow.docker.length ? part(`${up}/${slow.docker.length}`, slow.docker.some((c) => c.health === "bad") ? "danger" : "") : null;
    }
    case "git": {
      const dirty = slow.git.filter((g) => g.dirty + g.ahead + g.behind > 0).length;
      return slow.git.length ? part(String(dirty), dirty ? "warn" : "") : null;
    }
    case "gmail":
      return slow.mail ? part(String(slow.mail.unread)) : null;
    case "mentions":
      return count(feed.mentions);
    case "notices":
      return count(feed.alerts.length);
    case "hours":
      return slow.hours?.rain_from ? part(t("widgets.rainAt", { at: slow.hours.rain_from })) : null;
    case "market": {
      const q = slow.quotes[0] ?? s.market;
      return q ? part(`${signedPercent(q.change)}%`, q.change > 0 ? "ok" : q.change < 0 ? "danger" : "") : null;
    }
    case "traffic": {
      const r = traffic?.reading?.routes.find((x) => !x.error);
      return r ? part(`${r.minutes} min`, r.minutes - r.free_minutes > 10 ? "danger" : "") : null;
    }
    case "music":
      return s.music ? part(`${shortTitle(s.music.title, 26)}${s.music.artist ? ` · ${shortTitle(s.music.artist, 18)}` : ""}`, "", true) : null;
    case "capture":
      return part(t("widgets.jot"));
    case "clips":
      return slow.clips.length ? part(String(slow.clips.length)) : null;
    case "clock":
      return part(clock(new Date(now)));
    default: {
      const text = pillText(item, s);
      return text === null ? null : part(text, levelOf(item, s));
    }
  }
}
