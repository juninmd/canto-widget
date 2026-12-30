import { useCallback, useEffect, useRef, useState } from "react";
import { api, todayLocal, type GmailSummary, type MarketQuote, type Task, type WeatherView } from "../../lib/api";
import { useWindowVisible } from "../../lib/useWindowVisible";
import type { ForgeFilter, ForgeItem, ForgeList, ForgeLists, ForgeSection } from "../forge/forgeTypes";
import { applyChecks, applyConflicts, applyReviews } from "../forge/forgeChecks";
import type { Signals } from "../forge/forgeAttention";
import { dayStart } from "../tasks/summary";

export type BriefForges = { github: ForgeLists | null; gitlab: ForgeLists | null; githubSignals: Signals };

export type BriefData = {
  tasks: Task[];
  yesterday: Task[];
  weather: WeatherView | null;
  mail: GmailSummary | null;
  reviews: ForgeItem[];
  mine: ForgeItem[];
  ciFailing: ForgeItem[];
  mentions: number;
  market: MarketQuote[];
  forges: BriefForges;
};

const NO_FORGES: BriefForges = { github: null, gitlab: null, githubSignals: {} };
export const EMPTY_BRIEF: BriefData = { tasks: [], yesterday: [], weather: null, mail: null, reviews: [], mine: [], ciFailing: [], mentions: 0, market: [], forges: NO_FORGES };

const SECTIONS: ForgeSection[] = ["review_requested", "others_prs", "assigned", "my_prs", "my_issues"];

/** Rust always sends every section; an older or partial answer still has to count without crashing. */
function asLists(raw: unknown): ForgeLists | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Partial<Record<ForgeSection, ForgeList>>;
  const out = {} as ForgeLists;
  for (const key of SECTIONS) {
    const list = value[key];
    out[key] = list && Array.isArray(list.items) ? list : { total: 0, items: [] };
  }
  return out;
}

const FILTER: ForgeFilter = { text: "", kind: "pr", sort: "updated", order: "desc" };
const TTL_MS = 5 * 60_000;

type Cache = { day: string; data: BriefData; ready: boolean; at: number; pending: number };
let cache: Cache | null = null;
let runSeq = 0;
const listeners = new Set<() => void>();

const notify = () => {
  for (const listener of [...listeners]) listener();
};

/** Drops the module cache (tests, and a fresh sign-in that should not show the previous account's brief). */
export function clearBriefCache(): void {
  cache = null;
  runSeq++;
  notify();
}

/** The day before `day` ("YYYY-MM-DD"), by local midnight so a daylight-saving shift cannot skip or repeat a day. */
export function previousDay(day: string): string {
  return todayLocal(new Date(dayStart(day) - 1));
}

function load(day: string, force: boolean): void {
  if (!force && cache?.day === day) {
    if (cache.pending > 0) return;
    if (cache.ready && Date.now() - cache.at < TTL_MS) return;
  }
  const run = ++runSeq;
  const entry: Cache = { day, data: EMPTY_BRIEF, ready: false, at: 0, pending: 0 };
  cache = entry;
  notify();
  const live = () => cache === entry && runSeq === run;
  const put = (patch: Partial<BriefData>) => {
    if (!live()) return;
    entry.data = { ...entry.data, ...patch };
    notify();
  };
  const land = <T,>(p: Promise<T>, apply: (value: T) => void) => {
    entry.pending++;
    void p
      .then((value) => {
        if (live()) apply(value);
      }, () => {})
      .catch(() => {})
      .finally(() => {
        if (!live()) return;
        entry.pending--;
        if (entry.pending === 0) {
          entry.ready = true;
          entry.at = Date.now();
          notify();
        }
      });
  };
  land(api.tasksForDay(day), (tasks) => put({ tasks }));
  land(api.tasksForDay(previousDay(day)), (yesterday) => put({ yesterday }));
  land(api.weatherGet(), (weather) => put({ weather }));
  land(api.gmailSummary("unread", ""), (mail) => put({ mail }));
  land(api.marketGet(), (v) => put({ market: v.quotes.filter((q) => q.group !== "crypto").slice(0, 3) }));
  land(api.mentionsUnread(), (mentions) => put({ mentions: typeof mentions === "number" ? mentions : 0 }));
  // Both forges at once; one that is not connected rejects and adds nothing.
  land(
    Promise.allSettled([api.githubLists(FILTER), api.gitlabLists(FILTER)]).then(async (results) => {
      const github = asLists(results[0].status === "fulfilled" ? results[0].value : null);
      const gitlab = asLists(results[1].status === "fulfilled" ? results[1].value : null);
      const reviews = [github, gitlab].flatMap((l) => l?.review_requested.items ?? []);
      const own = [github, gitlab].flatMap((l) => l?.my_prs.items ?? []);
      const prs = github?.my_prs.items ?? [];
      let ciFailing: ForgeItem[] = [];
      let githubSignals: Signals = {};
      if (prs.length > 0) {
        try {
          const checks = await api.githubPrsChecks(prs.map((i) => ({ repo: i.repo, number: i.number })));
          const failing = new Set(checks.filter((c) => c.status === "failure").map((c) => `${c.repo}#${c.number}`));
          ciFailing = prs.filter((i) => failing.has(`${i.repo}#${i.number}`));
          githubSignals = { ci: applyChecks({}, checks), conflicts: applyConflicts({}, checks), reviews: applyReviews({}, checks) };
        } catch {
          // checks are a bonus on top of the lists
        }
      }
      return { reviews, mine: own, ciFailing, forges: { github, gitlab, githubSignals } };
    }),
    (patch) => put(patch),
  );
}

/**
 * Every source of the brief is read on its own and lands when it is ready: an account that is not connected, or a
 * source that fails, just leaves its block out. Cached across mounts for a few minutes and only fetched while the
 * window is visible; `reload` bypasses the cache.
 */
export function useBrief(day: string, active = true): { data: BriefData; ready: boolean; reload: () => void } {
  const visible = useWindowVisible();
  const [, setTick] = useState(0);
  const [seq, setSeq] = useState(0);
  const forced = useRef(false);

  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    listeners.add(bump);
    return () => {
      listeners.delete(bump);
    };
  }, []);

  useEffect(() => {
    if (!visible || !active) return;
    const force = forced.current;
    forced.current = false;
    load(day, force);
  }, [day, visible, active, seq]);

  const reload = useCallback(() => {
    forced.current = true;
    setSeq((n) => n + 1);
  }, []);

  const current = active && cache?.day === day ? cache : null;
  return { data: current?.data ?? EMPTY_BRIEF, ready: current?.ready ?? false, reload };
}
