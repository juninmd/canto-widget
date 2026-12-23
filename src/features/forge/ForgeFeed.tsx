import type { ForgeFilter, ForgeItem, ForgeList, ForgeLists, ForgeSection as ForgeSectionKey } from "../../lib/api";
import type { Forge } from "./forge";
import { isFiltered } from "./forge";
import type { CiMap, ConflictMap, ReviewMap } from "./forgeChecks";
import { checkKey } from "./forgeChecks";
import type { SummaryFocus } from "./forgeFocus";
import { focusList } from "./forgeFocus";
import type { BoardModel } from "./forgeBoardModel";
import { needsAttention, type Signals } from "./forgeAttention";
import { clockLabel } from "../../lib/clockLabel";
import { t } from "../../i18n";
import ErrorBanner from "../../components/ErrorBanner";
import EmptyState from "../../components/EmptyState";
import Skeleton from "../../components/Skeleton";
import { PullIcon } from "../../components/Icons";
import ForgeQueue from "./ForgeQueue";
import ForgeRow from "./ForgeRow";
import ForgeSection from "./ForgeSection";
import PrCommentersCatalog from "./PrCommentersCatalog";
import type { CommenterGroup } from "./prCommenters";
import PrView from "./PrView";

type Props = {
  forge: Forge;
  login: string;
  lists: ForgeLists | null;
  model: BoardModel;
  filter: ForgeFilter;
  focus: SummaryFocus | null;
  attending: boolean;
  hideDrafts: boolean;
  loading: boolean;
  loadingMore: readonly ForgeSectionKey[];
  error: string;
  limitedUntil?: number | null;
  ci?: CiMap;
  conflicts?: ConflictMap;
  reviews?: ReviewMap;
  pins: Set<string>;
  onPin: (url: string) => void;
  onPeek: (item: ForgeItem) => void;
  onMore: (key: ForgeSectionKey) => void;
  onRetry: () => void;
  view: "items" | "commenters";
  commenters: { commenters: CommenterGroup[]; loading: boolean };
  peeked: ForgeItem | null;
  onClosePeek: () => void;
};

/** The scrollable body of the lists view: queue or grouped sections, plus the PR/MR view and commenters catalog. */
export default function ForgeFeed(p: Props) {
  const { lists, model, forge, login, ci, conflicts, reviews } = p;
  const kindList = (l: ForgeList) => model.kindList(l);
  const signals: Signals = { ci, conflicts, reviews };

  if (p.view === "commenters") {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        <PrCommentersCatalog commenters={p.commenters.commenters} loading={p.commenters.loading} profiles={forge === "github"} />
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      {p.limitedUntil ? (
        <p role="status" className="m-0 text-xs text-muted">
          {t("forge.rateLimited", { time: clockLabel(p.limitedUntil) })}
        </p>
      ) : null}
      {p.error && <ErrorBanner message={p.error} onRetry={p.onRetry} busy={p.loading} />}
      <div className="flex-1 space-y-3 overflow-y-auto pr-1">
        {lists && model.shape === "queue" && (
          <ForgeQueue
            items={model.queueItems}
            onPeek={p.onPeek}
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
                onPeek={it.is_pr ? () => p.onPeek(it) : undefined}
              />
            )}
          />
        )}
        {!lists && p.loading && <Skeleton label={t("forge.loading")} rows={4} />}
        {lists && model.shown.length === 0 && (
          <ul className="m-0 list-none p-0">
            <EmptyState icon={<PullIcon />} title={t("uiForge.focusEmpty")} />
          </ul>
        )}
        {lists && model.showPinned && (
          <ForgeSection
            title={t("forge.pinned")}
            section="pinned"
            forge={forge}
            list={{ total: model.pinnedItems.length, items: model.pinnedItems }}
            login={login}
            filtered={false}
            loadingMore={false}
            onMore={() => {}}
            ci={ci}
            conflicts={conflicts}
            reviews={reviews}
            hideDrafts={p.hideDrafts}
            grid={model.shape !== "list"}
            onPeek={p.onPeek}
            pins={p.pins}
            onPin={(it) => p.onPin(it.url)}
          />
        )}
        {lists &&
          model.shape !== "queue" &&
          model.shown.map(({ key, title }) => (
            <ForgeSection
              key={key}
              title={title}
              section={key}
              forge={forge}
              list={kindList(focusList(lists, key, p.focus, ci))}
              login={login}
              filtered={isFiltered(p.filter) || p.focus === "failing"}
              loadingMore={p.loadingMore.includes(key)}
              onMore={() => p.onMore(key)}
              ci={ci}
              conflicts={conflicts}
              reviews={reviews}
              hideDrafts={p.hideDrafts}
              grid={model.shape !== "list"}
              onPeek={p.onPeek}
              pins={p.pins}
              onPin={(it) => p.onPin(it.url)}
              hidePinned={model.showPinned}
              needs={p.attending ? (it: ForgeItem) => needsAttention(key, it, new Date(), signals) : undefined}
            />
          ))}
      </div>
      {p.peeked && <PrView forge={forge} item={p.peeked} login={login} onClose={p.onClosePeek} />}
    </div>
  );
}
