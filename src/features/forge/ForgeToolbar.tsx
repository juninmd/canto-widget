import { useState } from "react";
import type { ForgeFilter } from "../../lib/api";
import { kinds, type Forge } from "./forge";
import type { ForgeLayout } from "./forgeLayout";
import { t } from "../../i18n";
import SearchField from "../../components/SearchField";
import { Chip, IconButton } from "./ForgeBits";
import ForgeSortMenu from "./ForgeSortMenu";
import { CommentGlyph, GridLayoutIcon, ListLayoutIcon, QueueLayoutIcon } from "./ForgeIcons";
import { EyeOffIcon } from "../../components/Icons";

type Props = {
  forge: Forge;
  filter: ForgeFilter;
  text: string;
  onText: (v: string) => void;
  onApply: (patch: Partial<ForgeFilter>) => void;
  onKind: (kind: ForgeFilter["kind"]) => void;
  layout: ForgeLayout;
  onLayout: (l: ForgeLayout) => void;
  hideDrafts: boolean;
  onHideDrafts: () => void;
  attention: boolean;
  onAttention: () => void;
  stuck: number;
  view: "items" | "commenters";
  onView: (v: "items" | "commenters") => void;
  commenters: number;
};

const LAYOUTS: [ForgeLayout, () => React.JSX.Element][] = [
  ["list", ListLayoutIcon],
  ["grid", GridLayoutIcon],
  ["queue", QueueLayoutIcon],
];

/** One clean toolbar: search, sort and layout on top; kind, toggles and the items/comments view inline below. */
export default function ForgeToolbar(p: Props) {
  const [focused, setFocused] = useState(false);
  const hint = focused || p.text.trim() !== p.filter.text;
  const apply = (patch: Partial<ForgeFilter>) => p.onApply({ ...p.filter, text: p.text.trim(), ...patch });
  const items = p.view === "items";

  return (
    <div className="flex flex-col gap-1.5">
      {items && (
        <>
          <div className="flex items-center gap-1.5">
            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                apply({});
              }}
              onFocus={() => setFocused(true)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
              }}
              className="min-w-0 flex-1"
            >
              <SearchField
                value={p.text}
                onChange={p.onText}
                label={t("forge.filterLabel")}
                placeholder={p.forge === "github" ? t("forge.filterPlaceholderGithub") : t("forge.filterPlaceholderGitlab")}
                className="[&_input]:py-1.5 [&_input]:text-xs"
              />
            </form>
            <ForgeSortMenu forge={p.forge} filter={p.filter} onApply={apply} />
            <div role="group" aria-label={t("forge.layout.label")} className="flex shrink-0 gap-0.5 rounded-lg border border-edge bg-ink/60 p-0.5">
              {LAYOUTS.map(([l, Icon]) => (
                <IconButton key={l} label={t(`forge.layout.${l}`)} on={p.layout === l} onClick={() => p.onLayout(l)}>
                  <Icon />
                </IconButton>
              ))}
            </div>
          </div>
          {hint && (
            <p id="forge-filter-hint" className="px-1 text-xs text-faint">
              {t("forge.filterHint")}
            </p>
          )}
        </>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {items && (
          <>
            <div role="group" aria-label={t("forge.kindGroup")} className="flex flex-wrap gap-1">
              {kinds(p.forge).map(({ kind, label }) => (
                <Chip key={kind} on={p.filter.kind === kind} onClick={() => p.onKind(kind)}>
                  {label}
                </Chip>
              ))}
            </div>
            <span aria-hidden="true" className="h-4 w-px bg-edge" />
            {p.stuck > 0 && (
              <Chip on={p.attention} title={t("forge.attentionTitle")} onClick={p.onAttention}>
                {t("forge.attention", { n: p.stuck })}
              </Chip>
            )}
            <button
              type="button"
              aria-pressed={p.hideDrafts}
              aria-label={t("forge.hideDrafts")}
              title={t("forge.hideDrafts")}
              onClick={p.onHideDrafts}
              className={`canto-hit grid size-6 shrink-0 place-items-center rounded-md border transition-colors ${p.hideDrafts ? "border-accent/65 bg-accent/12 text-accent-text" : "border-edge bg-ink/40 text-muted hover:border-line hover:bg-hover hover:text-fg"}`}
            >
              <EyeOffIcon />
            </button>
          </>
        )}
        <div role="group" aria-label={t("forge.view.label")} className={`flex gap-1 ${items ? "ml-auto" : ""}`}>
          {!items && (
            <Chip on={false} onClick={() => p.onView("items")}>
              {t("forge.view.items")}
            </Chip>
          )}
          <button
            type="button"
            aria-pressed={p.view === "commenters"}
            aria-label={t("forge.view.commenters", { n: p.commenters })}
            title={t("forge.view.commenters", { n: p.commenters })}
            onClick={() => p.onView(p.view === "commenters" ? "items" : "commenters")}
            className={`canto-hit inline-flex shrink-0 items-center gap-1 rounded-md border px-2 text-xs font-medium transition-colors ${
              p.view === "commenters" ? "border-accent/65 bg-accent/12 text-accent-text" : "border-edge bg-ink/40 text-muted hover:border-line hover:bg-hover hover:text-fg"
            }`}
          >
            <CommentGlyph />
            {p.commenters > 0 && <span className="tabular-nums">{p.commenters}</span>}
          </button>
        </div>
      </div>
    </div>
  );
}
