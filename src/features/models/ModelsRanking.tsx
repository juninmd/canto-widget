import { api, errText, type ModelRow, type ModelsView } from "../../lib/api";
import { clockOrDay } from "../../lib/clockLabel";
import { LOCALE, t } from "../../i18n";
import { BellIcon, PulseIcon } from "../../components/Icons";
import DataTable, { type Column } from "../../components/DataTable";
import EmptyState from "../../components/EmptyState";
import FoldBlock from "../../components/FoldBlock";
import SearchField from "../../components/SearchField";
import ViewSwitch from "../../components/ViewSwitch";
import ResultsMeta from "../../components/ResultsMeta";
import { SORTS, formatReleased } from "./models";
import { IconButton, ToggleChip } from "./ModelsBits";
import ModelGroups from "./ModelGroups";
import ModelItem from "./ModelItem";
import ModelsTray from "./ModelsTray";
import { VIEWS, type useModelsRanking } from "./useModelsRanking";

const SITE = "https://artificialanalysis.ai/";
const COLUMNS: Column<ModelRow>[] = [
  { key: "rank", label: t("models.col.rank"), align: "right", render: (m) => m.rank, sort: (m) => m.rank },
  { key: "name", label: t("models.col.model"), render: (m) => <span className="font-medium text-fg">{m.name}</span>, sort: (m) => m.name },
  { key: "creator", label: t("models.col.creator"), render: (m) => m.creator, sort: (m) => m.creator },
  {
    key: "score",
    label: t("models.col.score"),
    align: "right",
    render: (m) => m.score.toLocaleString(LOCALE, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    sort: (m) => m.score,
  },
  {
    key: "price",
    label: t("models.col.price"),
    align: "right",
    render: (m) => (m.price === null ? "—" : m.price.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })),
    sort: (m) => m.price ?? Infinity,
  },
  { key: "speed", label: t("models.col.speed"), align: "right", render: (m) => (m.speed === null ? "—" : Math.round(m.speed)), sort: (m) => m.speed ?? -1 },
  {
    key: "cache",
    label: t("models.col.cache"),
    align: "right",
    render: (m) => (m.cache_price === null ? "—" : m.cache_price.toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 3 })),
    sort: (m) => m.cache_price ?? Infinity,
  },
  { key: "released", label: t("models.col.released"), render: (m) => (m.released ? formatReleased(m.released) : "—"), sort: (m) => m.released ?? "" },
];

type Props = {
  view: ModelsView;
  marked: string[];
  ranking: ReturnType<typeof useModelsRanking>;
  onPick: (id: string) => void;
  onToggleAlerts: () => void;
  onGoCompare: () => void;
  onSourceError: (e: unknown) => void;
};

/** The Ranking half of the tab: unified sort/group/bell toolbar, search, view switch, filters and the list or table. */
export default function ModelsRanking({ view, marked, ranking, onPick, onToggleAlerts, onGoCompare, onSourceError }: Props) {
  const { sort, setSort, filters, offered, ranked, rows, query, setQuery, needle, layout, setLayout, grouped, setGrouped, groups, max, open, setOpen, list, toggleFilter, clearFilters } = ranking;
  const logos = view.logos ?? {};
  const nextAt = clockOrDay(view.next_fetch_at);
  const filtering = needle !== "" || filters.length > 0;
  const bell = view.alerts ? t("models.alertOff") : t("models.alertOn");

  const item = (r: ModelRow, i: number, level = false) => (
    <ModelItem
      key={r.id}
      row={r}
      rows={view.models}
      max={max}
      sort={sort}
      index={i}
      open={open === r.id}
      picked={marked.includes(r.id)}
      onToggle={() => setOpen(open === r.id ? null : r.id)}
      onPick={() => onPick(r.id)}
      logo={r.logo ? logos[r.logo] : undefined}
      level={level}
    />
  );

  const focusFirst = () => list.current?.querySelector<HTMLElement>("button")?.focus();

  return (
    <>
      <div className="flex shrink-0 items-start gap-2">
        <div className="min-w-0 flex-1">
          <div role="group" aria-label={t("uima.sortBy")} className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-faint">{t("uima.sortBy")}</span>
            {SORTS.map((k) => (
              <ToggleChip key={k} on={sort === k} onClick={() => setSort(k)}>
                {t(`models.sort.${k}`)}
              </ToggleChip>
            ))}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ToggleChip on={grouped} onClick={() => setGrouped(!grouped)} title={t("models.groupLevelsTitle")}>
            {t("models.groupLevels")}
          </ToggleChip>
          <IconButton label={bell} title={bell} pressed={view.alerts} onClick={onToggleAlerts}>
            <BellIcon on={view.alerts} />
          </IconButton>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <SearchField
          className="min-w-0 flex-1"
          value={query}
          onChange={setQuery}
          label={t("models.find.label")}
          placeholder={t("models.find.placeholder")}
          onArrowDown={layout === "list" && !grouped && rows.length > 0 ? focusFirst : undefined}
        />
        <ViewSwitch value={layout} options={VIEWS} onChange={setLayout} />
      </div>
      {rows.length > 0 && (
        <ResultsMeta shown={rows.length} total={ranked.length} filtering={needle !== ""} onClear={() => setQuery("")} />
      )}
      {offered.length > 0 && (
        <FoldBlock
          tab="models"
          id="filters"
          title={t("fold.filters")}
          summary={filters.length ? filters.map((f) => t(`models.filter.${f}`)).join(" · ") : undefined}
        >
          <div role="group" aria-label={t("models.filterLabel")} className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] text-faint">{t("models.filterLabel")}</span>
            {offered.map((f) => (
              <ToggleChip key={f} on={filters.includes(f)} onClick={() => toggleFilter(f)}>
                {t(`models.filter.${f}`)}
              </ToggleChip>
            ))}
          </div>
        </FoldBlock>
      )}
      {view.throttled && (
        <p role="status" className="shrink-0 text-[11px] text-faint">
          {t("models.throttled", { time: nextAt })}
        </p>
      )}
      <div className="relative min-h-0 flex-1 overflow-y-auto pr-1">
        {rows.length === 0 ? (
          <ul>
            <EmptyState
              icon={<PulseIcon />}
              title={needle ? t("browse.noResultsFor", { query: query.trim() }) : t("models.empty")}
              action={
                filtering ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="canto-hit min-h-[28px] rounded-md border border-edge bg-ink/40 px-2.5 text-[11.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
                  >
                    {t("browse.clearFilters")}
                  </button>
                ) : undefined
              }
            />
          </ul>
        ) : layout === "table" ? (
          <DataTable label={t("models.view.rank")} columns={COLUMNS} rows={rows} rowKey={(m) => m.id} />
        ) : grouped ? (
          <ModelGroups groups={groups} logos={logos} item={item} />
        ) : (
          <ol ref={list} className="flex flex-col gap-2">
            {rows.map((r, i) => item(r, i))}
          </ol>
        )}
        <p className="mt-3 text-[10px] leading-snug text-faint">{t("models.alertsHint")}</p>
        {marked.length > 0 && <ModelsTray ids={marked} onGo={onGoCompare} />}
      </div>
      <div className="flex shrink-0 items-center gap-1 text-[10px] text-faint">
        <span>{t("models.source")}</span>
        <button
          type="button"
          onClick={() => void api.openLink(SITE).catch((e) => onSourceError(errText(e)))}
          className="canto-hit min-h-[24px] rounded-md px-1 text-muted transition-colors hover:bg-hover hover:text-fg"
        >
          artificialanalysis.ai
        </button>
      </div>
    </>
  );
}
