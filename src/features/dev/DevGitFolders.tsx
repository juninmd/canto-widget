import { t } from "../../i18n";
import { ChevronIcon, CrossIcon } from "../../components/Icons";
import type { GitRepo, GitView } from "./devTypes";
import { IconButton } from "./DevBits";
import { lastSegment } from "./gitView";

type Props = {
  view: GitView | null;
  roots: string[];
  repos: GitRepo[];
  busy: boolean;
  open: boolean;
  onToggle: () => void;
  path: string;
  onPath: (value: string) => void;
  onDepth: (depth: number) => void;
  onRemove: (root: string) => void;
  onAdd: (path: string) => void;
  onBrowse: () => void;
};

const SMALL_BTN =
  "canto-hit min-h-[28px] shrink-0 rounded-md border border-edge/80 bg-ink/30 px-2.5 text-[11px] font-medium text-fg transition-colors hover:bg-hover disabled:cursor-default disabled:opacity-40";

/** The folders the user lets Canto read, the scan depth and the way to add or remove one. */
export default function DevGitFolders({ view, roots, repos, busy, open, onToggle, path, onPath, onDepth, onRemove, onAdd, onBrowse }: Props) {
  const expanded = open || roots.length === 0;
  return (
    <section className="overflow-hidden rounded-xl border border-edge/80 bg-ink/35">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="canto-hit flex min-h-[28px] min-w-0 flex-1 items-center gap-2 text-left text-[12px] font-semibold text-fg"
        >
          <span aria-hidden="true" className={`shrink-0 text-muted transition-transform ${expanded ? "rotate-90" : ""}`}>
            <ChevronIcon dir="right" />
          </span>
          <span className="truncate">
            {t("dev.git.folders")} · {roots.length}
          </span>
        </button>
        {expanded && (
          <div className="flex shrink-0 items-center gap-0.5 text-[10.5px] text-faint">
            <span className="mr-1">{t("dev.git.depth")}</span>
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={view?.depth === d}
                onClick={() => onDepth(d)}
                className={`canto-hit grid size-6 place-items-center rounded-md border font-mono text-[10.5px] tabular-nums transition-colors ${
                  view?.depth === d
                    ? "border-accent/45 bg-accent/10 text-accent-text"
                    : "border-edge/80 bg-ink/30 text-muted hover:bg-hover hover:text-fg"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        )}
      </div>
      {!expanded && roots.length > 0 && (
        <div className="flex flex-wrap gap-1 px-3 pb-2">
          {roots.map((r) => (
            <span key={r} title={r} className="max-w-full truncate rounded-md bg-hover/70 px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {lastSegment(r)}
            </span>
          ))}
        </div>
      )}
      {expanded && (
        <div className="flex flex-col gap-2.5 border-t border-edge/70 px-3 py-2.5">
          {roots.length === 0 && view && <p className="text-[11.5px] leading-snug text-muted">{t("dev.git.noFolders")}</p>}
          {roots.length > 0 && (
            <ul className="flex flex-col divide-y divide-edge/50 overflow-hidden rounded-lg border border-edge/70 bg-ink/25">
              {roots.map((r) => (
                <li key={r} className="flex items-center gap-2 px-2.5 py-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[11px] text-fg" title={r}>
                      {r}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-faint">{t("dev.git.repoCount", { n: repos.filter((x) => x.root === r).length })}</p>
                  </div>
                  <IconButton label={t("dev.git.removeFolder", { path: r })} danger onClick={() => onRemove(r)}>
                    <CrossIcon />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
          <form
            className="flex items-center gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              if (path.trim()) {
                onAdd(path.trim());
                onPath("");
              }
            }}
          >
            <input
              value={path}
              onChange={(e) => onPath(e.target.value)}
              placeholder={t("dev.git.pathPlaceholder")}
              aria-label={t("dev.git.pathPlaceholder")}
              spellCheck={false}
              className="canto-field h-8 min-w-0 flex-1 px-2.5 font-mono text-[11px]"
            />
            <button type="submit" disabled={busy || !path.trim()} className={SMALL_BTN}>
              {t("dev.git.add")}
            </button>
            <button type="button" disabled={busy} onClick={onBrowse} className={SMALL_BTN}>
              {t("dev.git.browse")}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
