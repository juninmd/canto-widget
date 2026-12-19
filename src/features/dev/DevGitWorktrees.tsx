import { t } from "../../i18n";
import ConfirmButton from "../../components/ConfirmButton";
import { ChevronIcon } from "../../components/Icons";
import type { GitView } from "./devTypes";
import { copyText, Switch } from "./DevBits";
import { CopyGlyph } from "./DevIcons";
import { cleanScript, safeWorktrees } from "./gitView";

type Props = {
  view: GitView | null;
  busy: boolean;
  open: boolean;
  onToggle: () => void;
  picked: Set<string> | null;
  onPicked: (next: Set<string> | null) => void;
  deleteBranch: boolean;
  onDeleteBranch: (on: boolean) => void;
  onFetch: () => void;
  onClean: () => void;
};

/** Worktrees whose branch already reached the remote: read the exact plan, pick what to remove, then clean. */
export default function DevGitWorktrees({
  view,
  busy,
  open,
  onToggle,
  picked,
  onPicked,
  deleteBranch,
  onDeleteBranch,
  onFetch,
  onClean,
}: Props) {
  const all = view?.worktrees ?? [];
  const safe = safeWorktrees(all);
  const chosen = picked ?? new Set(safe.map((w) => w.path));
  const selection = safe.filter((w) => chosen.has(w.path));
  const script = cleanScript(selection, deleteBranch);
  return (
    <section className="overflow-hidden rounded-xl border border-edge/80 bg-ink/35">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          aria-expanded={open}
          onClick={onToggle}
          className="canto-hit flex min-h-[28px] min-w-0 flex-1 items-center gap-2 text-left text-[12px] font-semibold text-fg"
        >
          <span aria-hidden="true" className={`shrink-0 text-muted transition-transform ${open ? "rotate-90" : ""}`}>
            <ChevronIcon dir="right" />
          </span>
          <span className="min-w-0 text-left leading-snug">{safe.length > 0 ? t("dev.git.wt.title", { n: safe.length }) : t("dev.git.wt.none")}</span>
        </button>
        <button
          type="button"
          disabled={busy || (view?.roots.length ?? 0) === 0}
          onClick={onFetch}
          className="canto-hit min-h-[26px] shrink-0 rounded-md border border-edge/80 bg-ink/30 px-2 text-[11px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg disabled:cursor-default disabled:opacity-40"
        >
          {t("dev.git.wt.fetch")}
        </button>
      </div>
      {open && (
        <div className="flex flex-col gap-2.5 border-t border-edge/70 px-3 py-2.5">
          <p className="text-[11px] leading-snug text-muted">{t("dev.git.wt.intro")}</p>
          {all.length > 0 && (
            <ul className="flex flex-col divide-y divide-edge/50 overflow-hidden rounded-lg border border-edge/70 bg-ink/25">
              {all.map((w) => (
                <li key={w.path} className={`flex items-start gap-2.5 px-2.5 py-2 ${w.safe ? "" : "opacity-60"}`}>
                  <input
                    type="checkbox"
                    aria-label={t("dev.git.wt.select", { path: w.path })}
                    disabled={!w.safe}
                    checked={w.safe && chosen.has(w.path)}
                    onChange={(e) => onPicked(new Set(e.target.checked ? [...chosen, w.path] : [...chosen].filter((p) => p !== w.path)))}
                    className="canto-box mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="flex min-w-0 flex-wrap items-center gap-x-1.5 text-[12px] font-semibold text-fg">
                      <span className="truncate">{w.repo}</span>
                      <span className="max-w-full truncate font-mono text-[10.5px] font-normal text-muted">{w.branch}</span>
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-faint" title={w.path}>
                      {w.path}
                    </p>
                    <p className={`mt-1 inline-flex items-center gap-1 text-[10.5px] font-medium ${w.safe ? "text-ok" : "text-warn"}`}>
                      <span aria-hidden="true" className={`size-1.5 rounded-full ${w.safe ? "bg-ok" : "bg-warn"}`} />
                      {t(`dev.git.wt.reason.${w.reason}`, { n: w.count })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <label className="flex items-center gap-2 text-[11.5px] text-muted">
            <Switch on={deleteBranch} onChange={onDeleteBranch} label={t("dev.git.wt.deleteBranch")} />
            {t("dev.git.wt.deleteBranch")}
          </label>
          {selection.length > 0 && (
            <details className="rounded-lg border border-edge/70 bg-ink/25 px-2.5 py-2 text-[11px] text-muted">
              <summary className="canto-hit cursor-pointer py-0.5 text-[11px] font-medium text-muted hover:text-fg">{t("dev.git.wt.script")}</summary>
              <pre className="mt-1.5 max-h-28 overflow-auto rounded-md bg-ink/70 p-2 font-mono text-[10.5px] whitespace-pre-wrap break-all">{script}</pre>
              <button
                type="button"
                onClick={() => copyText(script)}
                className="canto-hit mt-1.5 inline-flex min-h-[24px] items-center gap-1 rounded-md px-1.5 text-[11px] hover:bg-hover hover:text-fg"
              >
                <CopyGlyph />
                {t("dev.copy")}
              </button>
            </details>
          )}
          <ConfirmButton
            ask={t("dev.git.wt.confirm", { n: selection.length })}
            yes={t("dev.git.wt.confirm", { n: selection.length })}
            onConfirm={onClean}
            disabled={busy || selection.length === 0}
            className="canto-hit min-h-[28px] self-start rounded-md border border-accent/40 bg-accent/12 px-3 text-[11.5px] font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:cursor-default disabled:opacity-40"
          >
            {t("dev.git.wt.remove", { n: selection.length })}
          </ConfirmButton>
        </div>
      )}
    </section>
  );
}
