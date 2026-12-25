import { LOCALE, t } from "../../i18n";
import type { ExtendedRepeat, HttpMethod, Repeat, Routine, RoutineActionDraft, RoutineDraft } from "../../lib/api";

export type StepKind = "manual" | "page" | "program" | "webhook";

/** One step as the form edits it: every field of every kind, so switching kinds loses nothing typed. */
export type StepForm = {
  /** React key; also the id of a step not saved yet. */
  key: string;
  id: string | null;
  kind: StepKind;
  title: string;
  url: string;
  path: string;
  args: string;
  method: HttpMethod;
  /** Host of the address already saved; the address itself never comes back. */
  savedHost: string;
  hookUrl: string;
  body: string;
  header: string;
  secret: string;
  hasSecret: boolean;
};

export type RoutineForm = {
  title: string;
  time: string;
  /** 0 = Sunday ... 6 = Saturday; ignored while `monthDay` is set. */
  days: number[];
  monthDay: number | null;
  auto: boolean;
  steps: StepForm[];
};

let seq = 0;
export function newStep(kind: StepKind, extra: Partial<StepForm> = {}): StepForm {
  return {
    key: `new-${++seq}`, id: null, kind, title: "", url: "", path: "", args: "", method: "POST",
    savedHost: "", hookUrl: "", body: "", header: "", secret: "", hasSecret: false, ...extra,
  };
}

const EVERY = [0, 1, 2, 3, 4, 5, 6];
export const WORKDAYS = [1, 2, 3, 4, 5];
const same = (a: number[], b: number[]) => a.length === b.length && a.every((d, i) => d === b[i]);
export const isEveryDay = (days: number[]) => days.length === 7;
export const isWorkdays = (days: number[]) => same(days, WORKDAYS);

export function daysOf(repeat: Repeat | null, extended: ExtendedRepeat | null): number[] {
  if (extended?.tipo === "specific_days") return [...extended.days].sort();
  if (repeat?.tipo === "diaria") return EVERY;
  if (repeat?.tipo === "dias_uteis") return WORKDAYS;
  return repeat?.tipo === "semanal" ? [repeat.dia] : [];
}

/** The simplest rule for the days picked: the same ones the Tarefas tab offers, so both tabs show the same thing. */
export function ruleOf(days: number[], monthDay: number | null): Pick<RoutineDraft, "repeat" | "extended_repeat"> {
  if (monthDay !== null) return { repeat: null, extended_repeat: { tipo: "monthly", day: monthDay } };
  const sorted = [...days].sort();
  if (isEveryDay(sorted)) return { repeat: { tipo: "diaria" }, extended_repeat: null };
  if (isWorkdays(sorted)) return { repeat: { tipo: "dias_uteis" }, extended_repeat: null };
  if (sorted.length === 1) return { repeat: { tipo: "semanal", dia: sorted[0] }, extended_repeat: null };
  return { repeat: null, extended_repeat: { tipo: "specific_days", days: sorted } };
}

/** Sunday 2026-11-01 as day 0: names come from the locale instead of seven more keys per language. */
export const weekdayName = (day: number, width: "narrow" | "short" | "long") =>
  new Date(2026, 10, 1 + day).toLocaleDateString(LOCALE, { weekday: width }).replace(/\.$/, "");

export function daysLabel(r: Pick<Routine, "repeat" | "extended_repeat">): string {
  if (r.extended_repeat?.tipo === "monthly") return t("repeat.monthlyOn", { day: r.extended_repeat.day });
  const days = daysOf(r.repeat, r.extended_repeat);
  if (isEveryDay(days)) return t("repeat.daily");
  if (isWorkdays(days)) return t("repeat.weekdays");
  return days.map((d) => weekdayName(d, "short")).join(", ");
}

const hostOf = (url: string) => {
  try {
    return new URL(/^[a-z]+:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/** "C:\\Programas\\Slack.lnk" and "/Applications/Slack.app" both read "Slack". */
export const programName = (path: string) => (path.split(/[\\/]/).filter(Boolean).pop() ?? "").replace(/\.(exe|lnk|app|bat|cmd|com|msc|desktop|appimage)$/i, "");

/** The name a step gets when none was typed. */
export function suggestedTitle(s: StepForm): string {
  if (s.kind === "page") return hostOf(s.url) && t("routines.step.openName", { name: hostOf(s.url) });
  if (s.kind === "program") return programName(s.path) && t("routines.step.openName", { name: programName(s.path) });
  if (s.kind === "webhook") {
    const host = hostOf(s.hookUrl) || s.savedHost;
    return host && t("routines.step.callName", { name: host });
  }
  return "";
}

export function formOf(r: Routine): RoutineForm {
  return {
    title: r.title,
    time: r.time ?? "",
    days: daysOf(r.repeat, r.extended_repeat),
    monthDay: r.extended_repeat?.tipo === "monthly" ? r.extended_repeat.day : null,
    auto: r.auto,
    steps: r.steps.map((s) => {
      const a = r.actions[s.id];
      const base = { key: s.id, id: s.id, title: s.title };
      if (!a) return newStep("manual", base);
      if (a.kind === "page") return newStep("page", { ...base, url: a.url });
      if (a.kind === "program") return newStep("program", { ...base, path: a.path, args: a.args });
      return newStep("webhook", { ...base, method: a.method, savedHost: a.host, body: a.body, header: a.header, hasSecret: a.has_secret });
    }),
  };
}

function actionOf(s: StepForm): RoutineActionDraft | null {
  if (s.kind === "page") return { kind: "page", url: s.url };
  if (s.kind === "program") return { kind: "program", path: s.path, args: s.args };
  if (s.kind === "manual") return null;
  const header = s.header.trim();
  // Clearing the header's name drops the saved secret; leaving the value blank keeps it.
  const secret = header === "" ? "" : s.secret || (s.hasSecret ? null : "");
  return { kind: "webhook", method: s.method, url: s.hookUrl.trim() || null, body: s.body, header, secret };
}

export function draftOf(f: RoutineForm): RoutineDraft {
  return {
    title: f.title.trim(),
    time: f.time || null,
    ...ruleOf(f.days, f.monthDay),
    steps: f.steps.map((s) => ({ id: s.id, title: s.title.trim() || suggestedTitle(s), action: actionOf(s) })),
  };
}

/** The first thing missing, in the order of the form, or `null` when it can be saved. */
export function missing(f: RoutineForm): string | null {
  if (!f.title.trim()) return t("routines.need.name");
  if (f.monthDay === null && f.days.length === 0) return t("routines.need.days");
  for (const [i, s] of f.steps.entries()) {
    const n = i + 1;
    if (s.kind === "manual" && !s.title.trim()) return t("routines.need.text", { n });
    if (s.kind === "page" && !hostOf(s.url)) return t("routines.need.url", { n });
    if (s.kind === "program" && !s.path) return t("routines.need.program", { n });
    if (s.kind === "webhook" && !hostOf(s.hookUrl) && !s.savedHost) return t("routines.need.url", { n });
  }
  return null;
}
