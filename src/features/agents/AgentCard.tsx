import { api, errText, type HarnessView } from "../../lib/api";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import { CopyLine } from "../../components/CopyLine";
import { ExternalIcon, TerminalIcon } from "../../components/Icons";
import ReleaseNotes from "./ReleaseNotes";
import { agentSource, releaseDate, safeReleaseUrl, safeSiteUrl } from "./agents";

/** One coding-agent CLI: whether it is installed here, its release and the install command to copy. */
export default function AgentCard({ view, onError }: { view: HarnessView; onError: (message: string) => void }) {
  const release = view.release;
  const date = release ? releaseDate(release.published_at) : "";
  const releaseUrl = safeReleaseUrl(view);
  const siteUrl = safeSiteUrl(view);
  const link = releaseUrl ?? siteUrl;
  const linkLabel = releaseUrl ? t("agents.openRelease") : t("agents.openSite");

  function open(url: string) {
    void api.openLink(url).catch((e) => onError(errText(e) || t("agents.linkFailed")));
  }

  return (
    <li data-agent={view.id} className="flex flex-col gap-2 rounded-xl border border-edge bg-ink/40 p-3">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className={`grid size-8 shrink-0 place-items-center rounded-lg border ${
            view.installed ? "border-accent/40 bg-accent/10 text-accent-text" : "border-edge bg-ink/50 text-faint"
          }`}
        >
          <TerminalIcon />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="min-w-0 truncate text-xs font-semibold text-fg">{view.name}</h3>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                view.installed ? "bg-accent/15 text-accent-text" : "bg-edge/70 text-faint"
              }`}
            >
              <span aria-hidden="true" className={`size-1.5 rounded-full ${view.installed ? "bg-accent" : "bg-faint/60"}`} />
              {t(view.installed ? "agents.installed" : "agents.notInstalled")}
            </span>
            <span className="min-w-0 truncate text-[10px] text-faint">{agentSource(view)}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10.5px]">
            {release ? (
              <>
                <span
                  title={t("agents.release", { tag: release.tag })}
                  className="shrink-0 rounded-md bg-edge/70 px-1.5 py-px font-mono text-[10px] tabular-nums text-fg"
                >
                  {release.tag}
                </span>
                {date !== "" && (
                  <span className="min-w-0 truncate text-faint" title={date}>
                    {t("agents.released", { ago: timeAgo(release.published_at) })}
                  </span>
                )}
              </>
            ) : (
              <span className="min-w-0 truncate text-muted">{t("agents.releaseNone")}</span>
            )}
            {link && (
              <button
                type="button"
                onClick={() => open(link)}
                className="canto-hit ml-auto inline-flex min-h-[24px] shrink-0 items-center gap-1 rounded-md px-1.5 text-[10.5px] text-muted transition-colors hover:bg-hover hover:text-fg"
              >
                <ExternalIcon />
                {linkLabel}
              </button>
            )}
          </div>
          {view.installed && view.path && (
            <p className="mt-1 truncate font-mono text-[10px] text-faint" title={view.path}>
              {t("agents.path", { path: view.path })}
            </p>
          )}
          {view.error && (
            <p role="alert" className="mt-1.5 break-words rounded-lg border border-danger/30 bg-danger/10 px-2 py-1 text-[10.5px] text-danger">
              {view.error}
            </p>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-faint">{t("agents.install", { tool: view.install_tool })}</span>
        <CopyLine
          text={view.install_command}
          label={t("agents.copyCommand")}
          copiedLabel={t("agents.copied")}
          onError={() => onError(t("agents.copyFailed"))}
        />
      </div>
      {release && <ReleaseNotes notes={release.notes} />}
    </li>
  );
}
