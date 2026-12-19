import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, errText } from "../../lib/api";
import { useToast } from "../../lib/toast";
import { useLatestRequest } from "../../lib/useLatestRequest";
import { useWindowVisible } from "../../lib/useWindowVisible";
import { t } from "../../i18n";
import EmptyState from "../../components/EmptyState";
import ErrorBanner from "../../components/ErrorBanner";
import SearchField from "../../components/SearchField";
import Skeleton from "../../components/Skeleton";
import Spinner from "../../components/Spinner";
import { PulseIcon } from "../../components/Icons";
import type { GitView } from "./devTypes";
import { copyText, FilterTile, IconButton } from "./DevBits";
import { CopyGlyph, PullGlyph, TerminalGlyph } from "./DevIcons";
import DevGitFolders from "./DevGitFolders";
import DevGitWorktrees from "./DevGitWorktrees";
import { byRoot, filterRepos, type RepoFilter } from "./gitView";

const FILTERS: RepoFilter[] = ["all", "dirty", "ahead", "behind"];
const POLL_MS = 15000;
const LIST = "flex flex-col divide-y divide-edge/60 overflow-hidden rounded-xl border border-edge/80 bg-ink/35";

/** The folders the user chose, the repositories inside them, and the worktrees whose work already reached the remote. */
export default function DevGit() {
  const [view, setView] = useState<GitView | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RepoFilter>("all");
  const [folders, setFolders] = useState(false);
  const [review, setReview] = useState(false);
  const [path, setPath] = useState("");
  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [deleteBranch, setDeleteBranch] = useState(true);
  const notify = useToast();
  const visible = useWindowVisible();
  const live = useRef(true);
  const { bump, isLatest } = useLatestRequest();

  const apply = (v: GitView) => {
    setView(v);
    setError("");
  };
  // A poll answer that started before a change or fetch would overwrite the newer roots.
  const load = useCallback(() => {
    const id = bump();
    return api.devGitGet().then(
      (v) => live.current && isLatest(id) && apply(v),
      (e) => live.current && isLatest(id) && setError(errText(e) || t("dev.error")),
    );
  }, [bump, isLatest]);

  useEffect(() => {
    live.current = true;
    if (!visible) return;
    void load();
    const id = setInterval(() => void load(), POLL_MS);
    return () => {
      live.current = false;
      clearInterval(id);
    };
  }, [visible, load]);

  async function change(c: { add?: string; remove?: string; depth?: number }, done?: string) {
    setBusy(true);
    const id = bump();
    try {
      const v = await api.devGitRoot(c);
      if (isLatest(id)) apply(v);
      if (done) notify({ message: done });
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    } finally {
      setBusy(false);
    }
  }

  async function fetchRemote() {
    setBusy(true);
    const id = bump();
    try {
      const v = await api.devGitFetch();
      if (isLatest(id)) apply(v);
      notify({ message: t("dev.git.wt.fetched") });
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    } finally {
      setBusy(false);
    }
  }

  async function terminal(name: string, repo: string) {
    try {
      await api.devGitTerminal(repo);
    } catch (e) {
      notify({ message: t("dev.git.terminalFail", { name, msg: errText(e) }), type: "erro" });
    }
  }

  async function browse() {
    const chosen = await api.devPickFolder().catch(() => null);
    if (chosen) await change({ add: chosen }, t("dev.git.added"));
  }

  const loading = (view === null && !error) || busy;
  const repos = view?.repos ?? [];
  const roots = view?.roots ?? [];
  const dirty = repos.filter((r) => r.dirty > 0).length;
  const ahead = repos.filter((r) => r.ahead > 0).length;
  const behind = repos.filter((r) => r.behind > 0).length;
  const groups = useMemo(() => byRoot(filterRepos(repos, query, filter), roots), [repos, query, filter, roots]);
  const filtering = query.trim() !== "" || filter !== "all";

  async function clean() {
    setBusy(true);
    const selection = (view?.worktrees ?? []).filter((w) => w.safe && (picked ?? new Set((view?.worktrees ?? []).filter((x) => x.safe).map((x) => x.path))).has(w.path));
    let removed = 0;
    let branches = 0;
    try {
      for (const w of selection) {
        branches += (await api.devGitWorktreeRemove(w.repo_path, w.path, deleteBranch)) ? 1 : 0;
        removed++;
      }
      notify({ message: t("dev.git.wt.done", { n: removed, b: branches }) });
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    } finally {
      setPicked(null);
      setBusy(false);
      void load();
    }
  }

  async function pull(name: string, repo: string, changes: number) {
    if (changes > 0) return notify({ message: t("dev.git.pullBlocked", { name }) });
    try {
      notify({ message: t("dev.git.pulled", { name, msg: await api.devGitPull(repo) }) });
      void load();
    } catch (e) {
      notify({ message: errText(e), type: "erro" });
    }
  }

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  return (
    <>
      {error && <ErrorBanner message={error} onRetry={() => void load()} />}
      <DevGitWorktrees
        view={view}
        busy={busy}
        open={review}
        onToggle={() => setReview(!review)}
        picked={picked}
        onPicked={setPicked}
        deleteBranch={deleteBranch}
        onDeleteBranch={setDeleteBranch}
        onFetch={() => void fetchRemote()}
        onClean={() => void clean()}
      />
      <DevGitFolders
        view={view}
        roots={roots}
        repos={repos}
        busy={busy}
        open={folders}
        onToggle={() => setFolders(!folders)}
        path={path}
        onPath={setPath}
        onDepth={(depth) => void change({ depth })}
        onRemove={(root) => void change({ remove: root }, t("dev.git.removed", { path: root }))}
        onAdd={(root) => void change({ add: root }, t("dev.git.added"))}
        onBrowse={() => void browse()}
      />
      {view === null && !error ? (
        <Skeleton label={t(roots.length > 0 ? "dev.git.loading" : "dev.git.loadingFirst")} rows={3} />
      ) : busy ? (
        <p role="status" className="flex shrink-0 items-center gap-2 px-1 text-[11.5px] text-muted">
          <Spinner />
          {t(roots.length > 0 ? "dev.git.loading" : "dev.git.loadingFirst")}
        </p>
      ) : null}
      {view && roots.length > 0 && (
        <>
          <div role="group" aria-label={t("dev.git.filters")} className="grid shrink-0 grid-cols-4 gap-1.5">
            {FILTERS.map((f) => (
              <FilterTile
                key={f}
                active={filter === f}
                onClick={() => setFilter(f)}
                value={f === "all" ? repos.length : f === "dirty" ? dirty : f === "ahead" ? ahead : behind}
                label={t(f === "all" ? "dev.git.kpi.repos" : `dev.git.filter.${f}`)}
                tone={f === "dirty" ? "warn" : f === "ahead" ? "ok" : f === "behind" ? "danger" : "default"}
              />
            ))}
          </div>
          <SearchField value={query} onChange={setQuery} label={t("dev.git.search")} placeholder={t("dev.git.search")} />
          {groups.map(([root, list]) => (
            <section key={root} className="flex shrink-0 flex-col gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5 px-0.5">
                <h3 className="min-w-0 truncate text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted" title={root}>
                  {root}
                </h3>
                <span className="shrink-0 font-mono text-[10px] text-faint tabular-nums">{list.length}</span>
              </div>
              <ul className={LIST}>
                {list.map((r) => (
                  <li key={r.path} className="transition-colors hover:bg-hover/25">
                    <div className="flex items-start gap-2 px-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-semibold leading-tight text-fg">{r.name}</p>
                        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-snug text-faint">
                          <span className="max-w-full truncate rounded-md bg-hover/70 px-1.5 py-px font-mono text-[10.5px] text-muted">{r.branch}</span>
                          {r.dirty ? (
                            <span className="font-medium text-warn">{t("dev.git.dirty", { n: r.dirty })}</span>
                          ) : (
                            <span>{t("dev.git.clean")}</span>
                          )}
                          {r.ahead > 0 && <span className="font-medium text-accent-text">↑{r.ahead}</span>}
                          {r.behind > 0 && <span className="font-medium text-danger">↓{r.behind}</span>}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-0.5">
                        <IconButton label={t("dev.git.terminal", { name: r.name })} onClick={() => void terminal(r.name, r.path)}>
                          <TerminalGlyph />
                        </IconButton>
                        <IconButton label={t("dev.git.copyPath", { name: r.name })} onClick={() => copyText(r.path)}>
                          <CopyGlyph />
                        </IconButton>
                        <IconButton label={t("dev.git.pull", { name: r.name })} onClick={() => void pull(r.name, r.path, r.dirty)}>
                          <PullGlyph />
                        </IconButton>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!loading && repos.length === 0 && (
            <ul>
              <EmptyState icon={<PulseIcon />} title={t("dev.git.empty")} />
            </ul>
          )}
          {!loading && repos.length > 0 && groups.length === 0 && (
            <ul>
              <EmptyState
                icon={<PulseIcon />}
                title={t("dev.git.noMatch")}
                action={
                  filtering ? (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                    >
                      {t("dev.clear")}
                    </button>
                  ) : undefined
                }
              />
            </ul>
          )}
        </>
      )}
    </>
  );
}
