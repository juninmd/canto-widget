import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, errText, type HarnessView, type McpCall, type McpView } from "../../lib/api";
import { t, type MessageKey } from "../../i18n";
import { useRefreshEvent } from "../../lib/useRefreshEvent";
import EmptyState from "../../components/EmptyState";
import ErrorBanner from "../../components/ErrorBanner";
import { FilterTile } from "../../components/FilterTile";
import ResultsMeta from "../../components/ResultsMeta";
import SearchField from "../../components/SearchField";
import Skeleton from "../../components/Skeleton";
import Spinner from "../../components/Spinner";
import { PulseIcon } from "../../components/Icons";
import AccountsPanel from "./AccountsPanel";
import AgentCard from "./AgentCard";
import McpStatusCard from "./McpStatusCard";
import { agentCounts, filterAgents, type AgentFilter } from "./agents";

type Props = {
  onError?: (message: string) => void;
  onOpenSettings?: () => void;
};

const FILTERS: { key: AgentFilter; label: MessageKey }[] = [
  { key: "all", label: "agents.filter.all" },
  { key: "installed", label: "agents.filter.installed" },
  { key: "missing", label: "agents.filter.missing" },
  { key: "release", label: "agents.filter.release" },
];

/** The coding-agent CLIs on this machine, their releases and the local MCP server status. */
export default function AgentsTab({ onError = () => {}, onOpenSettings = () => {} }: Props) {
  const [views, setViews] = useState<HarnessView[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<AgentFilter>("all");
  const [query, setQuery] = useState("");
  const [mcp, setMcp] = useState<McpView | null>(null);
  const [calls, setCalls] = useState<McpCall[] | null>(null);
  const [mcpError, setMcpError] = useState("");
  const [mcpLoading, setMcpLoading] = useState(true);
  const live = useRef(true);

  const loadHarness = useCallback(async (force: boolean) => {
    setLoading(true);
    try {
      const list = await api.harnessList(force);
      if (!live.current) return;
      setViews(list ?? []);
      setError("");
    } catch (e) {
      if (live.current) setError(errText(e));
    } finally {
      if (live.current) setLoading(false);
    }
  }, []);

  const loadMcp = useCallback(async () => {
    setMcpLoading(true);
    try {
      const view = await api.mcpGet();
      if (!live.current) return;
      setMcp(view ?? null);
      setMcpError("");
      if (view && (view.enabled || view.running)) {
        const list = await api.mcpCalls();
        if (live.current) setCalls(list ?? []);
      } else if (live.current) {
        setCalls([]);
      }
    } catch (e) {
      if (live.current) {
        setMcpError(errText(e));
        setCalls(null);
      }
    } finally {
      if (live.current) setMcpLoading(false);
    }
  }, []);

  useEffect(() => {
    live.current = true;
    void loadHarness(false);
    void loadMcp();
    return () => {
      live.current = false;
    };
  }, [loadHarness, loadMcp]);

  useRefreshEvent("agents", () => {
    void loadHarness(false);
    void loadMcp();
  });

  const rows = views ?? [];
  const counts = useMemo(() => agentCounts(rows), [rows]);
  const shown = useMemo(() => filterAgents(rows, query, filter), [rows, query, filter]);
  const filtering = query.trim() !== "" || filter !== "all";
  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <div className="flex h-full min-h-0 flex-col gap-2.5 overflow-y-auto pr-0.5 [&>*]:shrink-0">
      <AccountsPanel />
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-fg">
            {views === null ? t("agents.tab") : t("agents.header", { installed: counts.installed, total: counts.all })}
          </p>
          <p className="text-[10.5px] leading-snug text-faint">{t("agents.subtitle")}</p>
        </div>
        <button
          type="button"
          onClick={() => void loadHarness(true)}
          disabled={loading}
          aria-busy={loading}
          aria-label={t("agents.refresh")}
          title={t("agents.refreshTitle")}
          className="canto-hit inline-flex min-h-[28px] shrink-0 items-center gap-1.5 rounded-lg border border-edge bg-ink/40 px-2.5 text-[11px] font-medium text-muted transition-colors hover:border-line/70 hover:bg-hover/60 hover:text-fg disabled:cursor-default disabled:opacity-55"
        >
          {loading ? <Spinner /> : <PulseIcon />}
          {t("agents.refresh")}
        </button>
      </div>
      <McpStatusCard view={mcp} calls={calls} loading={mcpLoading} error={mcpError} onOpenSettings={onOpenSettings} />

      {error && <ErrorBanner message={error} onRetry={() => void loadHarness(false)} busy={loading} />}

      {views === null ? (
        error ? null : <Skeleton label={t("agents.loading")} rows={4} />
      ) : views.length === 0 ? (
        <ul>
          <EmptyState
            icon={<PulseIcon />}
            title={t("agents.empty")}
            description={t("agents.emptyHint")}
            action={
              <button
                type="button"
                onClick={() => void loadHarness(true)}
                className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
              >
                {t("agents.refresh")}
              </button>
            }
          />
        </ul>
      ) : (
        <>
          <div role="group" aria-label={t("agents.filters")} className="grid grid-cols-4 gap-1.5">
            {FILTERS.map((item) => {
              const label = t(item.label);
              const count = counts[item.key === "all" ? "all" : item.key === "installed" ? "installed" : item.key === "missing" ? "missing" : "release"];
              return (
                <FilterTile
                  key={item.key}
                  active={filter === item.key}
                  onClick={() => setFilter(item.key)}
                  value={count}
                  label={label}
                  ariaLabel={t("agents.filter.aria", { label, n: count })}
                  tone={item.key === "missing" && counts.missing > 0 ? "warn" : "default"}
                />
              );
            })}
          </div>
          <SearchField value={query} onChange={setQuery} label={t("agents.search")} placeholder={t("agents.search")} />
          <ResultsMeta shown={shown.length} total={views.length} filtering={filtering} onClear={clearFilters} />
          {shown.length === 0 ? (
            <ul>
              <EmptyState
                icon={<PulseIcon />}
                title={t("agents.emptyFiltered")}
                action={
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                  >
                    {t("agents.clearFilters")}
                  </button>
                }
              />
            </ul>
          ) : (
            <ul aria-label={t("agents.list")} className="flex flex-col gap-2">
              {shown.map((view) => (
                <AgentCard key={view.id} view={view} onError={onError} />
              ))}
            </ul>
          )}
          <p className="text-[10px] leading-snug text-faint">
            {t("agents.hint")} · {t("agents.source")}
          </p>
        </>
      )}
    </div>
  );
}
