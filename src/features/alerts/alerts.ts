import type { AgendaItem, AlertOutcome, ResolvedAlert } from "../../lib/api";
import { minutesUntil } from "../agenda/agenda";
import { TASK_PREFIX } from "./reminders";
import { t, type MessageKey } from "../../i18n";

/** Same prefixes as `STATUS_PREFIX` and `MODEL_PREFIX` in `notification.rs`. */
export const STATUS_PREFIX = "status:";
export const MODEL_PREFIX = "model:";
/** Same prefix as `PR_PREFIX` in `notification.rs`: one of the user's own PRs has red CI or waits for a review. */
export const PR_PREFIX = "pr:";
/** Same prefix as `MENTION_PREFIX` in `notification.rs`: someone @-mentioned the user on GitHub or GitLab. */
export const MENTION_PREFIX = "mention:";
/** Same prefix as `DIGEST_PREFIX` in `notification.rs`: the morning summary of the day. */
export const DIGEST_PREFIX = "digest:";
/** Same prefix as `WEATHER_PREFIX` in `notification.rs`: the forecast asks for an umbrella, water, a jacket... */
export const WEATHER_PREFIX = "weather:";
/** Same prefix as `SYSTEM_PREFIX` in `notification.rs`: memory, disk, CPU or battery need attention. */
export const SYSTEM_PREFIX = "system:";
/** Same prefix as `INVITE_PREFIX` in `notification.rs`: someone invited the user to an event. */
export const INVITE_PREFIX = "invite:";
/** Same prefix as `BIRTHDAY_PREFIX` in `notification.rs`: a contact has a birthday today or tomorrow. */
export const BIRTHDAY_PREFIX = "birthday:";

export type AlertKind = "status" | "model" | "pr" | "mention" | "digest" | "weather" | "system" | "invite" | "birthday" | "task" | "meeting";
export type Tone = "danger" | "warn" | "accent" | "muted";

export function kindOf(e: AgendaItem): AlertKind {
  if (e.id.startsWith(STATUS_PREFIX)) return "status";
  if (e.id.startsWith(MODEL_PREFIX)) return "model";
  if (e.id.startsWith(PR_PREFIX)) return "pr";
  if (e.id.startsWith(MENTION_PREFIX)) return "mention";
  if (e.id.startsWith(DIGEST_PREFIX)) return "digest";
  if (e.id.startsWith(WEATHER_PREFIX)) return "weather";
  if (e.id.startsWith(SYSTEM_PREFIX)) return "system";
  if (e.id.startsWith(INVITE_PREFIX)) return "invite";
  if (e.id.startsWith(BIRTHDAY_PREFIX)) return "birthday";
  return e.id.startsWith(TASK_PREFIX) ? "task" : "meeting";
}

/** Red CI and a conflict are the loud ones; good news and plain activity are calm. */
const PR_TONE: Record<string, Tone> = {
  ci: "danger",
  conflict: "danger",
  stalled: "warn",
  changes: "warn",
  approved: "accent",
  ready: "accent",
  comment: "accent",
  reply: "accent",
  assigned: "accent",
  updates: "accent",
  others: "warn",
  review: "warn",
  "ci-pass": "accent",
  merged: "accent",
};

/** The one-line name of an own-work alert: its tag, or "sem revisão" for the first kind that had none. */
export function prLabel(tag: string | undefined): string {
  const known = ["ci", "stalled", "approved", "changes", "ready", "conflict", "comment", "reply", "assigned", "updates", "others", "review", "ci-pass", "merged"];
  return t(`alert.pr.${known.includes(tag ?? "") ? tag : "stalled"}` as MessageKey);
}

/** Statuspage's indicator decides how loud a service alert is; everything else keeps one tone per kind. */
export function toneOf(e: AgendaItem): Tone {
  switch (kindOf(e)) {
    case "status":
      if (e.tag === "major" || e.tag === "critical") return "danger";
      return e.tag === "maintenance" ? "muted" : "warn";
    case "model":
      return "muted";
    case "weather":
    case "system":
      return e.tag === "severe" ? "danger" : "warn";
    case "pr":
      return PR_TONE[e.tag ?? ""] ?? "warn";
    default:
      return "accent";
  }
}

const ORDER: Record<Tone, number> = { danger: 0, warn: 1, accent: 2, muted: 3 };

/** Worst first; ties keep arrival order, except meetings, which go by start time. */
export function sortAlerts(list: AgendaItem[]): AgendaItem[] {
  return list
    .map((e, i) => ({ e, i }))
    .sort((a, b) => {
      const byTone = ORDER[toneOf(a.e)] - ORDER[toneOf(b.e)];
      if (byTone !== 0) return byTone;
      if (kindOf(a.e) === "meeting" && kindOf(b.e) === "meeting") {
        const byStart = minutesUntil(a.e) - minutesUntil(b.e);
        if (Number.isFinite(byStart) && byStart !== 0) return byStart;
      }
      return a.i - b.i;
    })
    .map(({ e }) => e);
}

/** Statuspage's indicator in words; an unknown one reads as degraded, the least alarming true statement. */
export function levelLabel(tag: string | undefined): string {
  switch (tag) {
    case "critical":
      return t("alert.level.critical");
    case "major":
      return t("alert.level.major");
    case "maintenance":
      return t("alert.level.maintenance");
    default:
      return t("alert.level.minor");
  }
}

/** "entrou no Meet", "adiado"…: the main action is named after what the alert was about. */
export function outcomeLabel(item: AgendaItem, outcome: AlertOutcome): string {
  return outcome === "done" ? t(`alert.outcome.${kindOf(item)}`) : t(`alert.outcome.${outcome}`);
}

/** The log keeps a few days of a long-running widget; the column only shows what happened since local midnight. */
export function resolvedToday(list: readonly ResolvedAlert[], now = new Date()): ResolvedAlert[] {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return list.filter((r) => r.at >= midnight);
}

/** Alerts from public or local sources keep their details even locked; the vault is not the source. */
const PUBLIC_KINDS = [STATUS_PREFIX, MODEL_PREFIX, WEATHER_PREFIX, SYSTEM_PREFIX];
/** Private kinds wait for the unlock; only calendar meetings ring slimmed. */
const PRIVATE_KINDS = [TASK_PREFIX, PR_PREFIX, MENTION_PREFIX, DIGEST_PREFIX, INVITE_PREFIX, BIRTHDAY_PREFIX];

/** True when the alert holds no private detail (organizer, description, guests, attachments…), so it may ring locked. */
export function privateFree(e: AgendaItem): boolean {
  if (PUBLIC_KINDS.some((p) => e.id.startsWith(p))) return true;
  if (PRIVATE_KINDS.some((p) => e.id.startsWith(p))) return false;
  return !(
    e.organizer ||
    e.organizer_email ||
    e.creator ||
    e.description ||
    e.description_html ||
    e.guests ||
    e.attachments?.length ||
    e.response ||
    e.attendees?.length ||
    e.tag ||
    e.sender ||
    e.calendar ||
    e.people?.length
  );
}

/** The name to show for whoever triggered an alert: the full name, else the login; empty when unknown. */
export function senderName(e: AgendaItem): string {
  return e.sender?.name || e.sender?.login || "";
}

/** The sender's profile page: GitHub, or the GitLab instance the alert's link points at. */
export function senderProfile(e: AgendaItem): string {
  const login = e.sender?.login;
  if (!login) return "";
  if (e.tag !== "gitlab") return `https://github.com/${encodeURIComponent(login)}`;
  try {
    return `${new URL(e.link).origin}/${encodeURIComponent(login)}`;
  } catch {
    return "";
  }
}
