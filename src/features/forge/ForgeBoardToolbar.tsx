import type { ForgeFilter } from "../../lib/api";
import { t } from "../../i18n";
import ForgeFilterBar from "./ForgeFilterBar";
import SegmentedControl from "../../components/SegmentedControl";
import { saveLayout, type ForgeLayout } from "./forgeLayout";
import type { Forge } from "./forge";

type Props = {
  forge: Forge;
  filter: ForgeFilter;
  text: string;
  onText: (text: string) => void;
  onApply: (filter: ForgeFilter) => void;
  sheetOpen: boolean;
  activeFilters: number;
  filtersOpen: boolean;
  onToggleFilters: () => void;
  layout: ForgeLayout;
  onLayout: (layout: ForgeLayout) => void;
};

const LAYOUTS: [ForgeLayout, string][] = [
  ["list", "☰"],
  ["grid", "▦"],
  ["queue", "⇶"],
];

/** Search bar plus the filter sheet trigger and list/grid/queue layout switch. */
export default function ForgeBoardToolbar(p: Props) {
  const sheetId = `forge-${p.forge}-filters`;
  return (
    <ForgeFilterBar
      forge={p.forge}
      filter={p.filter}
      text={p.text}
      onText={p.onText}
      onApply={p.onApply}
      trailing={
        <>
          <button
            type="button"
            aria-expanded={p.sheetOpen}
            aria-controls={sheetId}
            aria-label={p.activeFilters > 0 ? t("forge.filters.n", { n: p.activeFilters }) : t("forge.filters")}
            title={t("forge.filters")}
            onClick={p.onToggleFilters}
            className={`canto-hit flex min-h-[28px] shrink-0 items-center gap-1 rounded-full px-2 text-1xs ${p.sheetOpen || p.activeFilters > 0 ? "bg-accent/15 text-accent-text" : "bg-edge text-muted hover:bg-active hover:text-fg"}`}
          >
            <span aria-hidden="true">⛉</span>
            {p.activeFilters > 0 && <span aria-hidden="true" className="tabular-nums">{p.activeFilters}</span>}
          </button>
          <SegmentedControl
            label={t("forge.layout.label")}
            value={p.layout}
            onChange={(l) => {
              saveLayout(l);
              p.onLayout(l);
            }}
            options={LAYOUTS.map(([l, glyph]) => ({
              value: l,
              content: <span aria-hidden="true">{glyph}</span>,
              ariaLabel: t(`forge.layout.${l}`),
              className: "grid min-h-[24px] min-w-[24px] place-items-center",
            }))}
          />
        </>
      }
    />
  );
}
