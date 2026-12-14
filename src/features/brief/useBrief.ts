import { useCallback, useEffect, useRef, useState } from "react";
import { api, todayLocal, type GmailSummary, type MarketQuote, type Task, type WeatherView } from "../../lib/api";
import type { ForgeFilter, ForgeItem, ForgeLists } from "../forge/forgeTypes";
import { dayStart } from "../tasks/summary";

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
};

export const EMPTY_BRIEF: BriefData = { tasks: [], yesterday: [], weather: null, mail: null, reviews: [], mine: [], ciFailing: [], mentions: 0, market: [] };

const FILTER: ForgeFilter = { text: "", kind: "pr", sort: "updated", order: "desc" };

/** The day before `day` ("YYYY-MM-DD"), by local midnight so a daylight-saving shift cannot skip or repeat a day. */
export function previousDay(day: string): string {
  return todayLocal(new Date(dayStart(day) - 1));
}

/**
 * Every source of the brief is read on its own and lands when it is ready: an account that is not connected, or a
 * source that fails, just leaves its block out. Nothing here shows an error; the brief is a summary, not a console.
 */
export function useBrief(day: string): { data: BriefData; ready: boolean; reload: () => void } {
  const [data, setData] = useState<BriefData>(EMPTY_BRIEF);
  const [pending, setPending] = useState(0);
  const run = useRef(0);
  const [seq, setSeq] = useState(0);

  useEffect(() => {
    const mine = ++run.current;
    const live = () => mine === run.current;
    const put = (patch: Partial<BriefData>) => live() && setData((d) => ({ ...d, ...patch }));
    const land = <T,>(p: Promise<T>, apply: (v: T) => void) => {
      setPending((n) => n + 1);
      void p.then(
        (v) => live() && apply(v),
        () => {},
      ).finally(() => live() && setPending((n) => n - 1));
    };
    setData(EMPTY_BRIEF);
    setPending(0);
    land(api.tasksForDay(day), (tasks) => put({ tasks }));
    land(api.tasksForDay(previousDay(day)), (yesterday) => put({ yesterday }));
    land(api.weatherGet(), (weather) => put({ weather }));
    land(api.gmailSummary("unread", ""), (mail) => put({ mail }));
    land(api.marketGet(), (v) => put({ market: v.quotes.filter((q) => q.group !== "crypto").slice(0, 3) }));
    land(api.mentionsUnread(), (mentions) => put({ mentions: typeof mentions === "number" ? mentions : 0 }));
    // Both forges at once; one that is not connected rejects and adds nothing.
    land(Promise.allSettled([api.githubLists(FILTER), api.gitlabLists(FILTER)]), async (results) => {
      const lists = results.filter((r): r is PromiseFulfilledResult<ForgeLists> => r.status === "fulfilled").map((r) => r.value);
      const reviews = lists.flatMap((l) => l.review_requested?.items ?? []);
      const own = lists.flatMap((l) => l.my_prs?.items ?? []);
      put({ reviews, mine: own });
      const github = results[0].status === "fulfilled" ? (results[0].value.my_prs?.items ?? []) : [];
      if (github.length === 0) return;
      try {
        const checks = await api.githubPrsChecks(github.map((i) => ({ repo: i.repo, number: i.number })));
        const failing = new Set(checks.filter((c) => c.status === "failure").map((c) => `${c.repo}#${c.number}`));
        put({ ciFailing: github.filter((i) => failing.has(`${i.repo}#${i.number}`)) });
      } catch {
        // checks are a bonus on top of the lists
      }
    });
    return () => {
      run.current++;
    };
  }, [day, seq]);

  const reload = useCallback(() => setSeq((n) => n + 1), []);
  return { data, ready: pending === 0, reload };
}
