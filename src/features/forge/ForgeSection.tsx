import { useEffect, useState } from "react";
import type { ForgeItem, ForgeList, ForgeSection as ForgeSectionKey } from "../../lib/api";
import type { Forge } from "./forge";
import type { CiMap, ConflictMap, ReviewMap } from "./forgeChecks";
import { checkKey } from "./forgeChecks";
import { attentionReason } from "./forgeAttention";
import { loadSnoozes, oldestFirst, snoozeUntil } from "./reviewRadar";
import { t } from "../../i18n";
import { loadSeen, markSeen, newComments, rememberItems } from "./forgeSeen";
import ForgeRow from "./ForgeRow";
import { useRepoAvatars } from "./useRepoAvatars";
import Accordion from "../../components/Accordion";
import EmptyState from "../../components/EmptyState";
import { IssueIcon } from "../../components/Icons";
import { loadClosed, toggleClosed } from "./forgeClosed";

type Props = {
  title: string;
  section: ForgeSectionKey | "pinned";
  forge: Forge;
  list: ForgeList;
  login: string;
  filtered: boolean;
  loadingMore: boolean;
  onMore: () => void;
  /** CI badges loaded in batch (GitHub); a PR missing here keeps the "ver CI" link. */
  ci?: CiMap;
  /** Merge conflicts the GitHub CI batch found; GitLab items already carry `conflict`. */
  conflicts?: ConflictMap;
  reviews?: ReviewMap;
  hideDrafts?: boolean;
  /** Narrows the list to the items that ask for my attention. */
  needs?: (item: ForgeItem) => boolean;
  /** Opens the PR/MR in the full-window view. */
  onPeek?: (item: ForgeItem) => void;
  /** Cards in two columns with the start of the description and the labels, instead of rows. */
  grid?: boolean;
  /** Pinned URLs; with `onPin` each row can be pinned, and `hidePinned` leaves them to the "Fixados" section. */
  pins?: Set<string>;
  onPin?: (item: ForgeItem) => void;
  hidePinned?: boolean;
};

export default function ForgeSection({ title, section, forge, list, login, filtered, loadingMore, onMore, ci, conflicts, reviews, hideDrafts, needs, onPeek, grid, pins, onPin, hidePinned }: Props) {
  const rest = list.total - list.items.length;
  const radar = section === "review_requested";
  const [snoozed, setSnoozed] = useState(loadSnoozes);
  const [showSnoozed, setShowSnoozed] = useState(false);
  const [seen, setSeen] = useState(loadSeen);
  const [closed, setClosed] = useState(loadClosed);
  const foldKey = `${forge}:${section}`;
  useEffect(() => setSeen(rememberItems(list.items)), [list.items]);
  const ordered = radar ? oldestFirst(list.items) : list.items;
  const now = Date.now();
  const hidden = radar ? ordered.filter((i) => snoozed[i.url] > now) : [];
  const shown = radar && !showSnoozed ? ordered.filter((i) => !(snoozed[i.url] > now)) : ordered;
  const kept = needs ? shown.filter(needs) : shown;
  const unpinned = hidePinned && pins ? kept.filter((it) => !pins.has(it.url)) : kept;
  const rows = hideDrafts ? unpinned.filter((it) => !it.draft) : unpinned;
  const photo = useRepoAvatars(forge, rows.map((it) => it.author_avatar ?? "").filter(Boolean));
  const onlyDrafts = rows.length === 0 && shown.length > 0;
  return (
    <Accordion
      id={`forge-${foldKey.replace(":", "-")}`}
      level={3}
      label={title}
      open={!closed.has(foldKey)}
      onToggle={() => setClosed(toggleClosed(closed, foldKey))}
      headingClassName="sticky top-0 z-10 -mx-0.5 mb-1.5 bg-panel"
      buttonClassName="min-h-7 gap-1.5 rounded px-0.5 py-1 text-xs font-bold uppercase tracking-wider text-muted hover:text-fg"
      title={
        <>
          <span className="canto-fold-title flex items-center gap-1.5">{title}</span>
          <span className="font-mono text-xs font-medium normal-case tracking-normal tabular-nums text-faint">{list.total}</span>
          <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-edge" />
        </>
      }
    >
      {radar && hidden.length > 0 && (
        <button
          type="button"
          onClick={() => setShowSnoozed(!showSnoozed)}
          className="canto-hit mb-1 rounded-md px-1.5 text-xs text-muted hover:bg-hover hover:text-fg active:bg-active"
        >
          {showSnoozed ? t("forge.snoozedHide") : t("forge.snoozedShow", { n: hidden.length })}
        </button>
      )}
      {list.items.length === 0 || onlyDrafts ? (
        <ul className="m-0 list-none p-0">
          <EmptyState icon={<IssueIcon />} title={filtered || onlyDrafts ? t("forge.emptyFiltered") : t("forge.empty")} />
        </ul>
      ) : (
        <ul className={grid ? "m-0 grid list-none grid-cols-2 gap-1.5 p-0 max-[420px]:grid-cols-1" : "m-0 list-none p-0"}>
          {rows.map((it) => (
            <ForgeRow
              key={it.url}
              item={it}
              grid={grid}
              avatar={it.author_avatar ? photo(it.author_avatar) : undefined}
              login={login}
              forge={forge}
              waiting={radar}
              ci={ci?.[checkKey(it.repo, it.number)]}
              conflict={it.is_pr && (it.conflict === true || conflicts?.[checkKey(it.repo, it.number)] === true)}
              review={reviews?.[checkKey(it.repo, it.number)]}
              pinned={pins?.has(it.url)}
              onPin={onPin ? () => onPin(it) : undefined}
              reason={section === "pinned" ? null : attentionReason(section, it, new Date(now), { ci, conflicts, reviews })}
              news={newComments(seen, it)}
              onOpen={() => setSeen(markSeen(it))}
              onPeek={onPeek && it.is_pr ? () => onPeek(it) : undefined}
              onSnooze={radar ? (kind) => setSnoozed(snoozeUntil(it.url, Date.now(), kind)) : undefined}
            />
          ))}
        </ul>
      )}
      {rest > 0 && (
        <button
          type="button"
          onClick={onMore}
          disabled={loadingMore}
          className="canto-hit mt-1.5 min-h-7 w-full rounded-xl border border-edge bg-ink/40 text-xs text-muted hover:border-line hover:bg-hover hover:text-fg active:bg-active disabled:opacity-60"
        >
          {loadingMore ? t("forge.loadingMore") : t("forge.showMore", { n: rest })}
        </button>
      )}
    </Accordion>
  );
}
