import { useEffect, useState } from "react";
import { api, errText } from "../lib/api";
import { useLatestRequest } from "../lib/useLatestRequest";
import { fold, foldIncludes } from "../lib/fold";
import { addDays, mondayOf } from "../features/planner/plannerView";
import { cachedRepos } from "./globalSearchRepos";
import { EMPTY_RESULTS, searchExtras, type SearchResults } from "./globalSearchSources";

const CAP = 5;

/** Debounced, race-safe search across every local source, with "nada encontrado" waiting for all of them. */
export function useGlobalSearch(today: string, onError: (message: string) => void) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults>(EMPTY_RESULTS);
  const [settled, setSettled] = useState("");
  const { bump, isLatest } = useLatestRequest();

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      bump();
      setResults(EMPTY_RESULTS);
      setSettled("");
      return;
    }
    const timer = setTimeout(() => {
      const id = bump();
      const low = fold(q);
      const put = (patch: Partial<SearchResults>) => isLatest(id) && setResults((prev) => ({ ...prev, ...patch }));
      setResults(EMPTY_RESULTS);
      setSettled("");
      const core = [
        api.tasksForDay(today).then((all) => put({ tasks: (all ?? []).filter((x) => foldIncludes(x.title, low)) })),
        api.tasksRange(mondayOf(today), addDays(mondayOf(today), 6)).then((groups) =>
          put({
            otherTasks: (groups ?? []).flatMap((g) => g.tasks).filter((x) => x.day !== today && foldIncludes(x.title, low)),
          }),
        ),
        api.notesSearch(q, CAP).then((page) => put({ notes: page?.items ?? [], notesTotal: page?.total ?? 0 })),
        api.clipList(q).then((list) => put({ clips: (list?.items ?? []).filter((c) => !c.image) })),
      ];
      const silent = [
        api
          .transcriptsList(q)
          .then((list) => put({ transcripts: list ?? [] }))
          .catch(() => put({ transcripts: [] })),
        // A forge that is not connected rejects: it simply has no repository to offer.
        cachedRepos(low)
          .then((hits) => put({ repos: hits }))
          .catch(() => put({ repos: [] })),
        searchExtras(q, today).then((extra) => put(extra)),
      ];
      void Promise.allSettled([...core, ...silent]).then((done) => {
        if (!isLatest(id)) return;
        setSettled(q);
        // One toast per search: a locked vault fails the core lookups with the same message.
        const failed = done.slice(0, core.length).find((r) => r.status === "rejected");
        if (failed) onError(errText((failed as PromiseRejectedResult).reason));
      });
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, today]);

  return { query, setQuery, results, settled };
}
