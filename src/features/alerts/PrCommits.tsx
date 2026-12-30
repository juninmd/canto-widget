import { api, type PrCommit } from "../../lib/api";
import Avatar from "../agenda/Avatar";
import ErrorBanner from "../../components/ErrorBanner";
import Skeleton from "../../components/Skeleton";
import type { Loaded } from "../forge/usePrLoad";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";

/** The commits of the pull request, oldest first; each one opens on the forge. */
export default function PrCommits({ commits, face }: { commits: Loaded<PrCommit[]>; face: (login: string) => string }) {
  if (commits.error) return <ErrorBanner message={commits.error} onRetry={commits.reload} busy={false} />;
  if (!commits.data) return <Skeleton label={t("alert.pr.commitsLoading")} rows={3} />;
  if (commits.data.length === 0) return <p className="m-0 text-faint">{t("alert.pr.commitsEmpty")}</p>;
  return (
    <ul aria-label={t("alert.pr.commits")} className="m-0 list-none divide-y divide-edge rounded-xl border border-edge bg-ink/40 p-0">
      {commits.data.map((c, i) => (
        <li key={`${c.sha}${i}`} className="flex items-center gap-2.5 px-3 py-2">
          <Avatar name={c.author || "?"} email={c.author} photo={face(c.author)} />
          <span className="min-w-0 flex-1">
            <b className="block break-words font-medium text-fg">{c.title}</b>
            <span className="text-xs text-muted">{[c.author, c.created_at && timeAgo(c.created_at)].filter(Boolean).join(" · ")}</span>
          </span>
          <button type="button" disabled={!c.url} onClick={() => void api.openLink(c.url).catch(() => {})} aria-label={t("alert.pr.commitOpen", { sha: c.sha })} className="canto-hit shrink-0 rounded-md px-1.5 font-mono text-xs text-muted enabled:hover:bg-hover enabled:hover:text-fg">
            {c.sha}
          </button>
        </li>
      ))}
    </ul>
  );
}
