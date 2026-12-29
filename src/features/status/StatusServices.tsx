import { useCallback, useEffect, useRef, useState } from "react";
import { api, errText, type StatusResult } from "../../lib/api";
import { timeAgo } from "../../lib/time";
import { isTroubled, level, sortByLastIncident } from "./status";
import { bySeverity, countLevels, matchesFilter, type StatusFilter } from "./statusView";
import { t } from "../../i18n";
import { RefreshIcon } from "../forge/ForgeIcons";
import Skeleton from "../../components/Skeleton";
import EmptyRetry from "../../components/EmptyRetry";
import { MascotIcon } from "../canary/Mascot";
import { PulseIcon } from "../../components/Icons";
import Spinner from "../../components/Spinner";
import StatusCard from "./StatusCard";
import StatusOverview from "./StatusOverview";
import StatusToolbar from "./StatusToolbar";
import SearchField from "../../components/SearchField";
import ResultsMeta from "../../components/ResultsMeta";
import { fold, foldIncludes } from "../../lib/fold";
import ViewSwitch from "../../components/ViewSwitch";
import FoldBlock from "../../components/FoldBlock";
import { useViewPref } from "../../lib/useViewPref";

const VIEWS = ["list", "grid"] as const;

/** Incident history from services the team depends on: read-only, no account needed. */
export default function StatusServices({ toolbar }: { toolbar?: HTMLElement | null }) {
  const [results, setResults] = useState<StatusResult[] | null>(null);
  const [view, setView] = useViewPref("status", VIEWS);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetchedAt, setFetchedAt] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [watched, setWatchedState] = useState<string[]>([]);
  // Fast consecutive toggles must build on each other, not on the list captured at render.
  const watchedRef = useRef<string[]>([]);
  const setWatched = useCallback((ids: string[]) => {
    watchedRef.current = ids;
    setWatchedState(ids);
  }, []);

  const load = useCallback(async (force: boolean) => {
    setLoading(true);
    try {
      setResults(sortByLastIncident(await api.apiStatus(force)));
      setFetchedAt(Date.now());
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
    void api
      .statusAlertsGet()
      .then((ids) => setWatched(ids ?? []))
      .catch(() => {});
  }, [load, setWatched]);

  async function toggleWatch(id: string) {
    const current = watchedRef.current;
    const next = current.includes(id) ? current.filter((w) => w !== id) : [...current, id];
    setWatched(next);
    try {
      const saved = (await api.statusAlertsSet(next)) ?? next;
      if (watchedRef.current === next) setWatched(saved);
    } catch (e) {
      if (watchedRef.current === next) setWatched(current);
      setError(errText(e));
    }
  }

  const now = Date.now();
  const sorted = results ? bySeverity(results, now) : [];
  const counts = results ? countLevels(results, now) : null;
  const bad = results?.filter((r) => isTroubled(r, now)).length ?? 0;
  const needle = fold(query.trim());
  const byLevel = sorted.filter((r) => matchesFilter(filter, level(r, now)));
  const shown = needle ? byLevel.filter((r) => foldIncludes(r.label, needle) || foldIncludes(r.id, needle)) : byLevel;

  return (
    <div className="flex h-full flex-col gap-2">
      <StatusToolbar host={toolbar}>
        <ViewSwitch value={view} options={VIEWS} onChange={setView} />
        {fetchedAt > 0 && <span title={t("status.cacheTitle")}>{t("status.updatedAgo", { ago: timeAgo(fetchedAt) })}</span>}
        <button
          type="button"
          onClick={() => void load(true)}
          disabled={loading}
          aria-busy={loading}
          aria-label={t("status.refresh")}
          title={t("status.refresh")}
          className="canto-hit grid h-[28px] min-w-[28px] place-items-center rounded-lg text-muted hover:bg-hover hover:text-fg active:bg-active disabled:opacity-60"
        >
          {loading ? <Spinner /> : <RefreshIcon />}
        </button>
      </StatusToolbar>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
        {results === null && !error ? (
          <Skeleton label={t("status.loading")} rows={4} />
        ) : results === null || counts === null || results.length === 0 ? (
          // Rust answers an empty list when no status page could be read: "0 operacionais" would read as data.
          <EmptyRetry icon={<MascotIcon mood="helmet"><PulseIcon /></MascotIcon>} message={t("uiStatus.none")} busy={loading} onRetry={() => void load(true)} />
        ) : (
          <>
            <FoldBlock tab="status" id="overview" title={filter === "all" ? t("fold.status.overview") : `${t("fold.status.overview")} •`} summary={t("status.summary", { bad, ok: counts.ok + counts.maintenance })}>
              <StatusOverview counts={counts} bad={bad} ok={counts.ok + counts.maintenance} filter={filter} onFilter={setFilter} />
            </FoldBlock>
            <SearchField value={query} onChange={setQuery} label={t("status.find.label")} placeholder={t("status.find.placeholder")} />
            <ResultsMeta shown={shown.length} total={byLevel.length} filtering={needle !== ""} onClear={() => setQuery("")} />
            {shown.length === 0 && <p className="rounded-xl border border-dashed border-edge px-3 py-3 text-center text-[11px] text-faint">{needle ? t("browse.noResultsFor", { query: query.trim() }) : t("uiStatus.filter.empty")}</p>}
            <div className={view === "grid" ? "grid grid-cols-2 items-start gap-2" : "flex flex-col gap-2"}>
            {shown.map((r) => (
              <StatusCard
                key={r.id}
                result={r}
                open={open === r.id}
                watched={watched.includes(r.id)}
                onToggle={() => setOpen(open === r.id ? null : r.id)}
                onWatch={() => void toggleWatch(r.id)}
                wide={view === "grid" && open === r.id}
                compact={view === "grid"}
              />
            ))}
            </div>
            <FoldBlock tab="status" id="hint" title={t("fold.status.hint")}>
              <p className="text-[10px] leading-snug text-faint">{t("status.alertsHint")}</p>
            </FoldBlock>
          </>
        )}
      </div>
    </div>
  );
}
