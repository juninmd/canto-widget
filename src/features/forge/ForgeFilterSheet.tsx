import type { ForgeFilter } from "../../lib/api";
import { kinds, type Forge } from "./forge";
import { t } from "../../i18n";

const CHIP = "canto-hit min-h-[24px] rounded-full px-2.5 text-[11px]";
const on = (p: boolean) => (p ? "bg-accent font-semibold text-on-accent" : "bg-edge text-muted hover:bg-active hover:text-fg");

type Props = {
  id: string;
  forge: Forge;
  filter: ForgeFilter;
  onKind: (kind: ForgeFilter["kind"]) => void;
  view: "items" | "commenters";
  onView: (v: "items" | "commenters") => void;
  commenters: number;
  stuck: number;
  attention: boolean;
  onAttention: () => void;
  hideDrafts: boolean;
  onHideDrafts: () => void;
  onSearch: () => void;
};

/** What used to be three stacked rows (view tabs, kind chips, option chips) lives behind the filter button. */
export default function ForgeFilterSheet(p: Props) {
  const items = p.view === "items";
  return (
    <div id={p.id} className="flex flex-col gap-1.5 rounded-xl border border-edge bg-ink/60 p-2">
      <div className="flex gap-1 rounded-xl bg-edge/60 p-0.5" role="tablist">
        {(["items", "commenters"] as const).map((v) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={p.view === v}
            onClick={() => p.onView(v)}
            className={`canto-hit flex-1 rounded-lg py-1 text-center text-[11px] font-medium transition-colors ${p.view === v ? "bg-ink text-fg shadow-xs" : "text-muted hover:text-fg"}`}
          >
            {v === "items" ? t("forge.view.items") : t("forge.view.commenters", { n: p.commenters })}
          </button>
        ))}
      </div>
      {items && (
        <div className="flex flex-wrap items-center gap-1.5">
          <div role="group" aria-label={t("forge.kindGroup")} className="flex gap-1">
            {kinds(p.forge).map(({ kind, label }) => (
              <button key={kind} type="button" aria-pressed={p.filter.kind === kind} onClick={() => p.onKind(kind)} className={`${CHIP} ${on(p.filter.kind === kind)}`}>
                {label}
              </button>
            ))}
          </div>
          {p.stuck > 0 && (
            <button type="button" aria-pressed={p.attention} title={t("forge.attentionTitle")} onClick={p.onAttention} className={`${CHIP} ${on(p.attention)}`}>
              {t("forge.attention", { n: p.stuck })}
            </button>
          )}
          <button type="button" aria-pressed={p.hideDrafts} onClick={p.onHideDrafts} className={`${CHIP} ${on(p.hideDrafts)}`}>
            {t("forge.hideDrafts")}
          </button>
          <button type="button" onClick={p.onSearch} aria-label={t("forge.search.open")} title="Ctrl+K" className={`${CHIP} ml-auto ${on(false)}`}>
            {t("forge.search.open")} <kbd className="font-mono text-[10px] text-faint">/</kbd>
          </button>
        </div>
      )}
    </div>
  );
}
