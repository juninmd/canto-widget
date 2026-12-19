import type { McpCall, McpView } from "../../lib/api";
import { t } from "../../i18n";
import { Panel } from "../../components/Panel";
import Skeleton from "../../components/Skeleton";
import { LinkIcon, PulseIcon } from "../../components/Icons";
import { maskEndpoint, recentCalls } from "./agents";

const OUTCOME = {
  ok: "settings.mcp.callOk",
  blocked: "settings.mcp.callBlocked",
  error: "settings.mcp.callError",
} as const;

/** Compact readout of the local MCP server; configuration stays in Settings. */
export default function McpStatusCard({
  view,
  calls,
  loading,
  error,
  onOpenSettings,
}: {
  view: McpView | null;
  calls: McpCall[] | null;
  loading: boolean;
  error: string;
  onOpenSettings: () => void;
}) {
  const active = view?.running === true;
  const latest = calls ? recentCalls(calls) : [];
  return (
    <Panel className="gap-2">
      <div className="flex items-center gap-2">
        <span
          aria-hidden="true"
          className={`grid size-7 shrink-0 place-items-center rounded-lg border ${
            active ? "border-ok/40 bg-ok/10 text-ok" : "border-edge bg-ink/40 text-faint"
          }`}
        >
          <PulseIcon />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-xs font-semibold text-fg">{t("agents.mcp.title")}</h2>
          {view && (
            <p className="truncate text-[10.5px] text-faint">
              {t("agents.mcp.endpoint")}: <code>{maskEndpoint(view.endpoint)}</code>
            </p>
          )}
        </div>
        {view && (
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
              active ? "bg-ok/15 text-ok" : "bg-panel text-faint"
            }`}
          >
            <span aria-hidden="true" className={`size-1.5 rounded-full ${active ? "bg-ok" : "bg-faint/60"}`} />
            {t(active ? "agents.mcp.active" : "agents.mcp.inactive")}
          </span>
        )}
      </div>
      {loading && !view && <Skeleton label={t("agents.mcp.loading")} rows={1} />}
      {error && (
        <p role="alert" className="break-words text-[11px] text-danger">
          {error}
        </p>
      )}
      {view?.enabled && calls !== null && (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">{t("agents.mcp.recent")}</span>
          {latest.length === 0 ? (
            <p className="text-[10.5px] text-faint">{t("agents.mcp.noCalls")}</p>
          ) : (
            <ul className="flex flex-col gap-1 rounded-lg border border-edge/70 bg-ink/30 px-2.5 py-1.5 text-[10.5px] text-muted">
              {latest.map((call, i) => (
                <li key={`${call.at}-${i}`} className="flex min-w-0 items-center gap-1.5">
                  <span className="shrink-0 font-medium text-fg">{call.agent}</span>
                  <span aria-hidden="true">·</span>
                  <code className="min-w-0 flex-1 truncate">{call.tool}</code>
                  {call.write && <span className="shrink-0 rounded bg-warn/10 px-1 text-warn">{t("settings.mcp.callWrite")}</span>}
                  <span
                    className={`shrink-0 ${
                      call.outcome === "blocked" ? "text-warn" : call.outcome === "error" ? "text-danger" : "text-ok"
                    }`}
                  >
                    {t(OUTCOME[call.outcome])}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10.5px] text-faint">{t("agents.mcp.maskedHint")}</span>
        <button
          type="button"
          onClick={onOpenSettings}
          className="canto-hit inline-flex min-h-[26px] shrink-0 items-center gap-1.5 rounded-md border border-edge bg-ink/40 px-2 text-[11px] font-medium text-muted transition-colors hover:border-line/70 hover:bg-hover/60 hover:text-fg"
        >
          <LinkIcon />
          {t("agents.mcp.open")}
        </button>
      </div>
    </Panel>
  );
}
