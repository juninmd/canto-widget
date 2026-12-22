import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errText, type ModelsView } from "../../lib/api";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import SubTabs from "../../components/SubTabs";
import { withSheet } from "./models";
import { loadPicked, savePicked, togglePick } from "./compareMetrics";
import ModelsCompare from "./ModelsCompare";
import ModelsRanking from "./ModelsRanking";
import { useModelsRanking } from "./useModelsRanking";

type View = "rank" | "compare";

/** LLMs ranked by Artificial Analysis' Intelligence Index, read keyless from its public page; Rust holds the 3 h floor. Each model opens its sheet in place, and up to four go side by side in Comparar. */
export default function ModelsTab() {
  const [view, setView] = useState<ModelsView | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<View>("rank");
  const [picked, setPickedState] = useState<string[]>(loadPicked);
  const ranking = useModelsRanking(view?.models);

  const setPicked = useCallback((ids: string[]) => {
    setPickedState(ids);
    savePicked(ids);
  }, []);

  const load = useCallback(async (force: boolean) => {
    setLoading(true);
    try {
      const next = await api.modelsGet(force);
      setView({ ...next, models: next.models.map(withSheet) });
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const all = view?.models;
  const marked = useMemo(() => (all ? picked.filter((id) => all.some((m) => m.id === id)) : []), [all, picked]);

  async function toggleAlerts() {
    if (!view) return;
    const next = !view.alerts;
    setView({ ...view, alerts: next });
    try {
      const saved = (await api.modelsAlertsSet(next)) ?? next;
      setView((v) => (v ? { ...v, alerts: saved } : v));
    } catch (e) {
      setView((v) => (v ? { ...v, alerts: !next } : v));
      setError(errText(e));
    }
  }

  if (view === null) {
    return error ? (
      <ErrorBanner message={error} onRetry={() => void load(false)} busy={loading} />
    ) : (
      <Skeleton label={t("models.loading")} rows={4} />
    );
  }

  const problem = error || view.error;
  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5">
      <div className="flex shrink-0 items-center justify-between gap-2 text-[11px] text-faint">
        <span className="truncate font-medium text-muted">
          {view.total > 0 ? t("models.header", { n: view.total }) : t("models.headerEmpty")}
          {view.index && ` · v${view.index}`}
        </span>
        <span className="flex shrink-0 items-center gap-2">
          {view.fetched_at > 0 && <span>{t("models.updatedAgo", { ago: timeAgo(view.fetched_at) })}</span>}
          <button
            type="button"
            onClick={() => void load(true)}
            disabled={loading}
            aria-busy={loading}
            title={t("models.nextFetchTitle")}
            className="canto-hit min-h-[26px] rounded-md border border-edge bg-ink/40 px-2 font-medium text-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-50"
          >
            {loading ? "..." : t("models.refresh")}
          </button>
        </span>
      </div>
      <SubTabs
        label={t("models.viewLabel")}
        tabs={[
          { key: "rank", label: t("models.view.rank") },
          { key: "compare", label: marked.length ? `${t("models.view.compare")} · ${marked.length}` : t("models.view.compare") },
        ]}
        value={tab}
        onChange={setTab}
      />
      {problem && (
        <div className="shrink-0">
          <ErrorBanner message={problem} onRetry={() => void load(false)} busy={loading} />
        </div>
      )}
      {tab === "rank" ? (
        <ModelsRanking
          view={view}
          marked={marked}
          ranking={ranking}
          onPick={(id) => setPicked(togglePick(marked, id))}
          onToggleAlerts={() => void toggleAlerts()}
          onGoCompare={() => setTab("compare")}
          onSourceError={(e) => setError(errText(e))}
        />
      ) : (
        <ModelsCompare rows={view.models} picked={marked} onChange={setPicked} />
      )}
    </div>
  );
}
