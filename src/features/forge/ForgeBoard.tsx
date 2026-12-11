import { useEffect, useState } from "react";
import { api, type ForgeItem, type ForgeList } from "../../lib/api";
import { freshness, isFiltered, visibleSections, type Forge } from "./forge";
import type { ForgeListsState } from "./useForgeLists";
import { useMentions } from "./useMentions";
import type { CiMap, ConflictMap, ReviewMap } from "./forgeChecks";
import { ATTENTION_SECTIONS, attentionCount, needsAttention } from "./forgeAttention";
import { effectiveFocus, focusList, focusSections, type SummaryFocus } from "./forgeFocus";
import { useForgeCommenters } from "./useForgeCommenters";
import { useRepos } from "./useRepos";
import { clockLabel } from "../../lib/clockLabel";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import FoldBlock from "../../components/FoldBlock";
import ForgeFilterBar from "./ForgeFilterBar";
import ForgeFilterSheet from "./ForgeFilterSheet";
import ForgeHeader from "./ForgeHeader";
import ForgeNextCard from "./ForgeNextCard";
import { nextAction } from "./forgeNext";
import { loadPins, togglePin } from "./forgePins";
import { savedLayout, saveLayout, type ForgeLayout } from "./forgeLayout";
import ForgeQueue from "./ForgeQueue";
import ForgeRow from "./ForgeRow";
import ForgeSearch from "./ForgeSearch";
import ForgeSection from "./ForgeSection";
import { checkKey } from "./forgeChecks";
import ForgeSummary from "./ForgeSummary";
import MentionsList from "./MentionsList";
import { savedHideDrafts, saveHideDrafts } from "./forgeDrafts";
import PrView from "./PrView";
import PrCommentersCatalog from "./PrCommentersCatalog";
import ReposList, { savedStats } from "./ReposList";
import Skeleton from "../../components/Skeleton";
import SubTabs from "../../components/SubTabs";

type Props = { forge: Forge; login: string; host?: string; lists: ForgeListsState; ci?: CiMap; conflicts?: ConflictMap; reviews?: ReviewMap; onDisconnect: () => void };

type Sub = "lists" | "issues" | "mentions" | "repos";

/** Connected forge: header, subtabs (lists vs mentions), PR/issue lists or commenters catalog. */
export default function ForgeBoard({ forge, login, host, lists: gh, ci, conflicts, reviews, onDisconnect }: Props) {
  const { lists } = gh;
  const fresh = lists ? freshness(lists) : null;
  const [sub, setSub] = useState<Sub>("lists");
  const [view, setView] = useState<"items" | "commenters">("items");
  const [pressed, setPressed] = useState<SummaryFocus | null>(null);
  const [known, setKnown] = useState(0);
  const [hideDrafts, setHideDrafts] = useState(savedHideDrafts);
  const [attention, setAttention] = useState(false);
  const [peeked, setPeeked] = useState<ForgeItem | null>(null);
  const [layout, setLayout] = useState<ForgeLayout>(savedLayout);
  const [searching, setSearching] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [text, setText] = useState(gh.filter.text);
  const [pins, setPins] = useState(loadPins);
  const focus = effectiveFocus(pressed, ci);

  const mentions = useMentions(forge);
  const { load: loadMentions, loaded } = mentions;
  const onMentions = sub === "mentions";
  const onRepos = sub === "repos";
  const [stats, setStats] = useState(savedStats);
  const repos = useRepos(forge, onRepos, stats);

  useEffect(() => {
    if (onMentions && !loaded) void loadMentions();
  }, [onMentions, loaded, loadMentions]);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        setSearching(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    api.mentionsUnread().then((n) => typeof n === "number" && setKnown(n), () => {});
  }, []);

  const unread = mentions.reply?.unread ?? known;
  const busy = onRepos ? repos.loading : onMentions ? mentions.loading : gh.loading;
  const refresh = () => (onRepos ? repos.refresh() : void (onMentions ? loadMentions(true) : gh.load(gh.filter, true, true)));
  const commenters = useForgeCommenters(forge, lists, view === "commenters");
  const signals = { ci, conflicts, reviews };
  const stuck = lists ? attentionCount(lists, new Date(), signals) : 0;
  const attending = attention && stuck > 0;
  // PRs/MRs and issues live in sub-tabs of their own; a section that holds both shows only the open tab's kind.
  const tabKind = sub === "issues" ? "issue" : "pr";
  const ofKind = (it: ForgeItem) => it.is_pr === (tabKind === "pr");
  const first = lists ? nextAction(lists, ci, conflicts) : null;
  const next = first && ofKind(first.item) ? first : null;
  const kindList = (list: ForgeList): ForgeList => {
    const items = list.items.filter(ofKind);
    return items.length === list.items.length ? list : { ...list, total: items.length, items };
  };
  const base = lists ? focusSections(visibleSections(forge, gh.filter.kind).filter((s) => s.kinds.includes(tabKind)), focus) : [];
  const shape = tabKind === "issue" && layout === "queue" ? "grid" : layout;
  const queueItems = lists
    ? [...(next ? [next.item] : []), ...base.flatMap(({ key }) => focusList(lists, key, focus, ci).items)].filter((it, k, all) => it.is_pr && !it.draft && all.findIndex((x) => x.url === it.url) === k)
    : [];
  const allItems = lists ? Object.values(lists).flatMap((l) => l.items) : [];
  const pinnedItems = allItems.filter((it, k, all) => ofKind(it) && pins.has(it.url) && all.findIndex((x) => x.url === it.url) === k);
  // Pinned items lead the lists only while nothing narrows them; a filter or focus keeps every item in its own section.
  const showPinned = pinnedItems.length > 0 && !attending && focus === null && !isFiltered(gh.filter) && shape !== "queue";
  // The sheet holds the view tabs, so it stays open while the commenters view is on.
  const sheetOpen = filtersOpen || view === "commenters";
  const activeFilters = Number(gh.filter.kind !== "all") + Number(hideDrafts) + Number(attending) + Number(view === "commenters");
  const shown = attending ? base.filter((s) => ATTENTION_SECTIONS.includes(s.key)) : base;

  return (
    <div className="relative flex h-full flex-col gap-2">
      <ForgeHeader
        login={login}
        host={host}
        cached={!onMentions && !onRepos && !!gh.error && !!lists}
        fetchedAt={onRepos ? repos.fetchedAt : onMentions ? null : (fresh?.fetchedAt ?? null)}
        busy={busy}
        onRefresh={refresh}
        onDisconnect={onDisconnect}
      />
      <SubTabs
        label={t("forge.sub.label")}
        value={sub}
        onChange={setSub}
        tabs={[
          { key: "lists", label: forge === "gitlab" ? "MRs" : "PRs" },
          { key: "issues", label: t("forge.kind.issues") },
          { key: "mentions", label: unread > 0 ? t("forge.sub.mentionsCount", { n: unread }) : t("forge.sub.mentions") },
          { key: "repos", label: t("forge.sub.repos") },
        ]}
      />
      {onRepos ? (
        <ReposList forge={forge} repos={repos} stats={stats} onStats={setStats} />
      ) : onMentions ? (
        <MentionsList forge={forge} mentions={mentions} />
      ) : (
        <>
          {next && (
            <FoldBlock tab={forge} id="next" title={t("forge.next.title")} summary={next.item.title}>
              <ForgeNextCard titled next={next} onOpen={() => (next.item.is_pr ? setPeeked(next.item) : void api.openLink(next.item.url))} />
            </FoldBlock>
          )}
          {lists && <ForgeSummary forge={forge} lists={lists} ci={ci} focus={focus} onFocus={(f) => {
                setPressed(f);
                if (f) setSub(f === "issues" ? "issues" : "lists");
              }} need={stuck} />}

          {view === "items" && (
            <ForgeFilterBar
              forge={forge}
              filter={gh.filter}
              text={text}
              onText={setText}
              onApply={(f) => void gh.load(f, false)}
              trailing={
                <>
                  <button
                    type="button"
                    aria-expanded={sheetOpen}
                    aria-controls={`forge-${forge}-filters`}
                    aria-label={activeFilters > 0 ? t("forge.filters.n", { n: activeFilters }) : t("forge.filters")}
                    title={t("forge.filters")}
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    className={`canto-hit flex min-h-[28px] shrink-0 items-center gap-1 rounded-full px-2 text-[11px] ${sheetOpen || activeFilters > 0 ? "bg-accent/15 text-accent-text" : "bg-edge text-muted hover:bg-active hover:text-fg"}`}
                  >
                    <span aria-hidden="true">⛉</span>
                    {activeFilters > 0 && <span aria-hidden="true" className="tabular-nums">{activeFilters}</span>}
                  </button>
                  <div role="group" aria-label={t("forge.layout.label")} className="flex shrink-0 gap-0.5 rounded-full bg-edge/60 p-0.5">
                    {([["list", "☰"], ["grid", "▦"], ["queue", "⇶"]] as const).map(([l, glyph]) => (
                      <button
                        key={l}
                        type="button"
                        aria-pressed={layout === l}
                        aria-label={t(`forge.layout.${l}`)}
                        title={t(`forge.layout.${l}`)}
                        onClick={() => {
                          saveLayout(l);
                          setLayout(l);
                        }}
                        className={`canto-hit grid min-h-[24px] min-w-[24px] place-items-center rounded-full text-[12px] ${layout === l ? "bg-ink font-semibold text-fg shadow-xs" : "text-muted hover:text-fg"}`}
                      >
                        <span aria-hidden="true">{glyph}</span>
                      </button>
                    ))}
                  </div>
                </>
              }
            />
          )}
          {sheetOpen && (
            <ForgeFilterSheet
              id={`forge-${forge}-filters`}
              forge={forge}
              filter={gh.filter}
              onKind={(kind) => {
                if (kind !== "all") setSub(kind === "issue" ? "issues" : "lists");
                void gh.load({ ...gh.filter, text: text.trim(), kind }, false);
              }}
              view={view}
              onView={setView}
              commenters={commenters.count}
              stuck={stuck}
              attention={attention}
              onAttention={() => setAttention(!attention)}
              hideDrafts={hideDrafts}
              onHideDrafts={() => {
                saveHideDrafts(!hideDrafts);
                setHideDrafts(!hideDrafts);
              }}
              onSearch={() => setSearching(true)}
            />
          )}

          {view === "items" ? (
            <>
              {fresh?.limitedUntil && (
                <p role="status" className="text-[11px] text-muted">
                  {t("forge.rateLimited", { time: clockLabel(fresh.limitedUntil) })}
                </p>
              )}
              {gh.error && <ErrorBanner message={gh.error} onRetry={() => void gh.load(gh.filter, true, true)} busy={gh.loading} />}
              <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {lists && shape === "queue" && (
                  <ForgeQueue
                    items={queueItems}
                    onPeek={setPeeked}
                    renderItem={(it) => (
                      <ForgeRow
                        key={it.url}
                        item={it}
                        grid
                        login={login}
                        forge={forge}
                        waiting={lists.review_requested.items.some((x) => x.url === it.url)}
                        ci={ci?.[checkKey(it.repo, it.number)]}
                        conflict={it.conflict === true || conflicts?.[checkKey(it.repo, it.number)] === true}
                        review={reviews?.[checkKey(it.repo, it.number)]}
                        onPeek={it.is_pr ? () => setPeeked(it) : undefined}
                      />
                    )}
                  />
                )}
                {!lists && gh.loading && <Skeleton label={t("forge.loading")} rows={4} />}
                {lists && shown.length === 0 && <p className="rounded-xl border border-dashed border-edge px-3 py-3 text-center text-[11px] text-faint">{t("uiForge.focusEmpty")}</p>}
                {lists && showPinned && (
                  <ForgeSection
                    title={t("forge.pinned")}
                    section="pinned"
                    forge={forge}
                    list={{ total: pinnedItems.length, items: pinnedItems }}
                    login={login}
                    filtered={false}
                    loadingMore={false}
                    onMore={() => {}}
                    ci={ci}
                    conflicts={conflicts}
                    reviews={reviews}
                    hideDrafts={hideDrafts}
                    grid={shape !== "list"}
                    onPeek={setPeeked}
                    pins={pins}
                    onPin={(it) => setPins(togglePin(pins, it.url))}
                  />
                )}
                {lists &&
                  shape !== "queue" &&
                  shown.map(({ key, title }) => (
                    <ForgeSection
                      key={key}
                      title={title}
                      section={key}
                      forge={forge}
                      list={kindList(focusList(lists, key, focus, ci))}
                      login={login}
                      filtered={isFiltered(gh.filter) || focus === "failing"}
                      loadingMore={gh.loadingMore.includes(key)}
                      onMore={() => void gh.more(key)}
                      ci={ci}
                      conflicts={conflicts}
                      reviews={reviews}
                      hideDrafts={hideDrafts}
                      grid={shape !== "list"}
                      onPeek={setPeeked}
                      pins={pins}
                      onPin={(it) => setPins(togglePin(pins, it.url))}
                      hidePinned={showPinned}
                      needs={attending ? (it) => needsAttention(key, it, new Date(), signals) : undefined}
                    />
                  ))}
              </div>
              {peeked && <PrView forge={forge} item={peeked} login={login} onClose={() => setPeeked(null)} />}
            </>
          ) : (
            <div className="flex-1 overflow-y-auto pr-1">
              <PrCommentersCatalog commenters={commenters.commenters} loading={commenters.loading} profiles={forge === "github"} />
            </div>
          )}
        </>
      )}
      {searching && (
        <ForgeSearch
          items={allItems}
          onClose={() => setSearching(false)}
          onPick={(it) => {
            setSearching(false);
            if (it.is_pr) setPeeked(it);
            else void api.openLink(it.url);
          }}
        />
      )}
    </div>
  );
}
