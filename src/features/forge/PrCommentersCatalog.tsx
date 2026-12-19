import { useMemo, useState } from "react";
import { api } from "../../lib/api";
import { timeAgo } from "../../lib/time";
import { t } from "../../i18n";
import Avatar from "../agenda/Avatar";
import { PullIcon } from "../../components/Icons";
import Skeleton from "../../components/Skeleton";
import SearchField from "../../components/SearchField";
import EmptyState from "../../components/EmptyState";
import { Chip } from "./ForgeBits";
import PersonCard from "./PersonCard";
import { filterCommenters, type CommenterGroup, type EnrichedComment } from "./prCommenters";

const PAGE_SIZE = 18;
const PR_PAGE_SIZE = 10;

type Props = {
  commenters: CommenterGroup[];
  loading?: boolean;
  /** GitHub only: GitLab's token has no profile lookup wired. */
  profiles?: boolean;
};

export default function PrCommentersCatalog({ commenters, loading, profiles }: Props) {
  const [query, setQuery] = useState("");
  const [hideBots, setHideBots] = useState(false);
  const [selectedLogin, setSelectedLogin] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [prsCount, setPrsCount] = useState(PR_PAGE_SIZE);

  const filtered = useMemo(() => filterCommenters(commenters, query, hideBots), [commenters, query, hideBots]);
  const visibleCommenters = filtered.slice(0, visibleCount);
  const selected = selectedLogin ? filtered.find((c) => c.login === selectedLogin) ?? null : null;

  const displayPrs = useMemo(() => {
    const prsMap = new Map<string, (typeof commenters)[0]["prs"][0]>();
    const sourcePrs = selected ? selected.prs : filtered.flatMap((c) => c.prs);
    for (const pr of sourcePrs) {
      const key = `${pr.repo}#${pr.number}`;
      const existing = prsMap.get(key);
      if (!existing) {
        prsMap.set(key, { ...pr, comments: [...pr.comments] });
      } else {
        for (const cm of pr.comments) {
          if (!existing.comments.some((ec) => ec.id === cm.id)) existing.comments.push(cm);
        }
      }
    }
    return Array.from(prsMap.values());
  }, [selected, filtered]);

  const visiblePrs = displayPrs.slice(0, prsCount);

  if (loading && commenters.length === 0) {
    return <Skeleton label={t("forge.commenters.loadingComments")} rows={3} />;
  }

  const totalComments = commenters.reduce((acc, c) => acc + c.totalComments, 0);
  const totalPrs = new Set(commenters.flatMap((c) => c.prs.map((p) => `${p.repo}#${p.number}`))).size;

  return (
    <div className="flex flex-col gap-2.5 text-xs text-fg">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="m-0 font-semibold">{t("forge.commenters.title")}</h3>
          <p className="m-0 text-xs text-faint">
            {t("forge.commenters.subtitle", { people: commenters.length, comments: totalComments, prs: totalPrs })}
          </p>
        </div>
        <Chip
          on={hideBots}
          onClick={() => {
            setHideBots((h) => !h);
            setVisibleCount(PAGE_SIZE);
          }}
        >
          {hideBots ? t("forge.commenters.showBots") : t("forge.commenters.hideBots")}
        </Chip>
      </div>

      <SearchField
        value={query}
        onChange={(v) => {
          setQuery(v);
          setVisibleCount(PAGE_SIZE);
          setPrsCount(PR_PAGE_SIZE);
        }}
        label={t("forge.commenters.searchPlaceholder")}
        placeholder={t("forge.commenters.searchPlaceholder")}
        shortcut={false}
      />

      {filtered.length === 0 ? (
        <ul className="m-0 list-none p-0">
          <EmptyState icon={<PullIcon />} title={commenters.length === 0 ? t("forge.commenters.empty") : t("forge.commenters.emptyFiltered")} />
        </ul>
      ) : (
        <>
          <div className="grid max-h-72 grid-cols-2 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-3" role="region" aria-label={t("forge.commenters.title")}>
            {visibleCommenters.map((c) => {
              const active = selectedLogin === c.login;
              return (
                <button
                  key={c.login}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedLogin(active ? null : c.login);
                    setPrsCount(PR_PAGE_SIZE);
                  }}
                  className={`flex items-center gap-2 rounded-xl border p-2 text-left transition-colors ${
                    active ? "border-accent/70 bg-accent/10" : "border-edge bg-ink/40 hover:border-line hover:bg-hover/60"
                  }`}
                >
                  <Avatar name={c.login} photo={c.avatarUrl} size="md" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-semibold text-fg">{`@${c.login}`}</span>
                      <span className={`shrink-0 rounded-full px-1 text-xs ${c.isBot ? "bg-edge text-faint" : "bg-accent/15 text-accent-text"}`}>{c.isBot ? t("forge.commenters.tagBot") : t("forge.commenters.tagHuman")}</span>
                    </div>
                    <span className="text-xs text-muted">
                      {t("forge.commenters.commentsCount", { n: c.totalComments })} · {t("forge.commenters.prsCount", { n: c.prsCount })}
                    </span>
                  </div>
                </button>
              );
            })}
            {filtered.length > visibleCount && (
              <button
                type="button"
                onClick={() => setVisibleCount((v) => v + PAGE_SIZE)}
                className="canto-hit col-span-2 rounded-xl border border-dashed border-edge py-1.5 text-center text-xs text-muted hover:border-line hover:text-fg sm:col-span-3"
              >
                {t("forge.commenters.showMore", { n: filtered.length - visibleCount })}
              </button>
            )}
          </div>

          <div className="mt-1 space-y-2">
            {selected && profiles && !selected.isBot && <PersonCard login={selected.login} />}
            {selected && (
              <div className="flex items-center justify-between text-xs text-muted">
                <span>{t("forge.commenters.filterBy", { login: selected.login })}</span>
                <button type="button" onClick={() => setSelectedLogin(null)} className="canto-hit rounded-md px-1.5 py-0.5 text-accent-text hover:underline">
                  {t("forge.commenters.clearFilter")}
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              {visiblePrs.map((pr) => (
                <div key={`${pr.repo}#${pr.number}`} className="rounded-xl border border-edge bg-ink/40 p-2.5">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => void api.openLink(pr.url).catch(() => {})}
                      className="flex min-w-0 items-center gap-1.5 truncate text-left text-xs font-medium text-fg transition-colors hover:text-accent-text"
                    >
                      <span className="shrink-0 text-accent-text"><PullIcon /></span>
                      <span className="truncate">{pr.title}</span>
                      <span className="shrink-0 text-xs text-faint">{`(${pr.repo}#${pr.number})`}</span>
                    </button>
                  </div>
                  <div className="ml-1 space-y-1 border-l border-edge pl-4">
                    {pr.comments.map((cm: EnrichedComment) => (
                      <div key={cm.id} className="text-xs">
                        <div className="flex items-center justify-between gap-1 text-xs text-faint">
                          <span className="font-medium text-muted">{`@${cm.author}`}</span>
                          <span>{timeAgo(cm.created_at)}</span>
                        </div>
                        {/* A real button: the comment opens from the keyboard too, not only with a click. */}
                        <button
                          type="button"
                          title={cm.url}
                          onClick={() => void api.openLink(cm.url).catch(() => {})}
                          className="line-clamp-2 w-full rounded-md text-left text-fg hover:text-accent-text hover:underline"
                        >
                          {cm.body}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {displayPrs.length > prsCount && (
                <button
                  type="button"
                  onClick={() => setPrsCount((p) => p + PR_PAGE_SIZE)}
                  className="canto-hit w-full rounded-xl border border-dashed border-edge py-1.5 text-center text-xs text-muted hover:border-line hover:text-fg"
                >
                  {t("forge.commenters.morePrs", { n: displayPrs.length - prsCount })}
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
