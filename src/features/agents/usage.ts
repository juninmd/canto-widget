import { LOCALE, t } from "../../i18n";
import type { AgentAccount, AgentMeter, AgentSession, AgentsView } from "../../lib/api";
import type { Level } from "../strip/stripModel";

/** Close to the end it asks for a look; past ninety there is little left. */
export const levelOfUse = (used: number): Level => (used >= 90 ? "danger" : used >= 75 ? "warn" : "");
export const USE_TEXT: Record<Level, string> = { "": "text-accent", warn: "text-warn", danger: "text-danger" };

/** The limit an account reaches first; a budget without a ceiling has none. */
export function topMeter(account: AgentAccount): (AgentMeter & { used: number }) | null {
  const measured = account.meters.filter((m): m is AgentMeter & { used: number } => m.used !== null);
  return measured.reduce<(AgentMeter & { used: number }) | null>((top, m) => (top === null || m.used > top.used ? m : top), null);
}

/** The account closest to a limit, for a pill that has room for one. */
export function closest(view: AgentsView | null | undefined): { account: AgentAccount; used: number } | null {
  let found: { account: AgentAccount; used: number } | null = null;
  for (const account of view?.accounts ?? []) {
    const used = topMeter(account)?.used;
    if (used !== undefined && (found === null || used > found.used)) found = { account, used };
  }
  return found;
}

/** "Claude pessoal": two accounts of one tool only differ by the name the person gave them. */
export function shortName(account: Pick<AgentAccount, "tool" | "tool_name" | "name">): string {
  return [account.tool === "claude" ? "Claude" : account.tool_name, account.name].filter(Boolean).join(" ");
}

const span = (n: number, unit: "hour" | "day") => Math.round(n).toLocaleString(LOCALE, { style: "unit", unit, unitDisplay: "long" });

export function meterLabel(m: AgentMeter): string {
  const period = () => {
    if (m.budget !== null || m.spent !== null) return t("agents.meter.budget");
    if (m.minutes === 7 * 24 * 60) return t("agents.meter.week");
    if (m.minutes >= 24 * 60) return span(m.minutes / (24 * 60), "day");
    return m.minutes ? span(m.minutes / 60, "hour") : "";
  };
  return [m.name, period()].filter(Boolean).join(", ") || t("agents.meter.plan");
}

const dollars = (v: number) => v.toLocaleString(LOCALE, { style: "currency", currency: "USD" });

/** What goes under the bar: the money, when it is money, and when the window starts over. */
export function meterDetail(m: AgentMeter, now: number): string {
  const parts: string[] = [];
  if (m.spent !== null) parts.push(m.budget === null ? t("agents.meter.spent", { spent: dollars(m.spent) }) : t("agents.meter.of", { spent: dollars(m.spent), budget: dollars(m.budget) }));
  if (m.resets_at > now) {
    const at = new Date(m.resets_at);
    const time = at.toLocaleTimeString(LOCALE, { hour: "2-digit", minute: "2-digit" });
    const near = m.resets_at - now < 6 * 24 * 60 * 60_000;
    const day = at.toLocaleDateString(LOCALE, near ? { weekday: "long" } : { day: "numeric", month: "long" });
    parts.push(at.toDateString() === new Date(now).toDateString() ? t("agents.meter.renews", { time }) : t("agents.meter.renewsDay", { day, time }));
  }
  return parts.join(" · ");
}

export type AgentNotice = { state: "waiting" | "done"; project: string; who: string; count: number };

/** What the pill grows to say: who waits for the person comes before who ended. */
export function noticeOf(view: AgentsView | null | undefined): AgentNotice | null {
  const news = (view?.sessions ?? []).filter((s) => s.news);
  const waiting = news.filter((s) => s.state === "waiting");
  const group = waiting.length > 0 ? waiting : news;
  const first = group[0];
  if (!view || !first) return null;
  const owner = (s: AgentSession) => view.accounts.find((a) => a.id === s.account);
  const names = group.map((s) => {
    const account = owner(s);
    return account ? shortName(account) : "";
  });
  return { state: waiting.length > 0 ? "waiting" : "done", project: first.project, who: [...new Set(names.filter(Boolean))].join(", "), count: group.length };
}
