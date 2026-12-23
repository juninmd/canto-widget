import type { ForgeFilter, ForgeItem, ForgeKind, ForgeList, ForgeLists, ForgeSection } from "../../lib/api";
import type { Forge } from "./forge";
import { isFiltered, visibleSections } from "./forge";
import { nextAction, type NextAction } from "./forgeNext";
import { ATTENTION_SECTIONS } from "./forgeAttention";
import { focusList, focusSections, type SummaryFocus } from "./forgeFocus";
import type { CiMap, ConflictMap, ReviewMap } from "./forgeChecks";
import type { ForgeLayout } from "./forgeLayout";

export type BoardModel = {
  tabKind: "pr" | "issue";
  next: NextAction | null;
  base: { key: ForgeSection; title: string }[];
  shape: ForgeLayout;
  queueItems: ForgeItem[];
  allItems: ForgeItem[];
  pinnedItems: ForgeItem[];
  showPinned: boolean;
  shown: { key: ForgeSection; title: string }[];
  kindList: (list: ForgeList) => ForgeList;
};

export function buildBoardModel(input: {
  forge: Forge;
  lists: ForgeLists | null;
  filter: ForgeFilter;
  sub: string;
  layout: ForgeLayout;
  focus: SummaryFocus | null;
  attending: boolean;
  pins: Set<string>;
  ci?: CiMap;
  conflicts?: ConflictMap;
  reviews?: ReviewMap;
}): BoardModel {
  const { forge, lists, filter, sub, layout, focus, attending, pins, ci, conflicts } = input;
  const tabKind = sub === "issues" ? "issue" : "pr";
  const ofKind = (it: ForgeItem) => it.is_pr === (tabKind === "pr");
  const first = lists ? nextAction(lists, ci, conflicts) : null;
  const next = first && ofKind(first.item) ? first : null;
  const kindList = (list: ForgeList): ForgeList => {
    const items = list.items.filter(ofKind);
    return items.length === list.items.length ? list : { ...list, total: items.length, items };
  };
  const base: { key: ForgeSection; title: string }[] = lists
    ? focusSections(visibleSections(forge, filter.kind).filter((s) => s.kinds.includes(tabKind as ForgeKind)), focus)
    : [];
  const shape: ForgeLayout = tabKind === "issue" && layout === "queue" ? "grid" : layout;
  const queueItems = lists
    ? [...(next ? [next.item] : []), ...base.flatMap(({ key }) => focusList(lists, key, focus, ci).items)]
        .filter((it, k, all) => it.is_pr && !it.draft && all.findIndex((x) => x.url === it.url) === k)
    : [];
  const allItems = lists ? Object.values(lists).flatMap((l) => l.items) : [];
  const pinnedItems = allItems.filter((it, k, all) => ofKind(it) && pins.has(it.url) && all.findIndex((x) => x.url === it.url) === k);
  const showPinned = pinnedItems.length > 0 && !attending && focus === null && !isFiltered(filter) && shape !== "queue";
  const shown = attending ? base.filter((s) => ATTENTION_SECTIONS.includes(s.key)) : base;
  return { tabKind, next, base, shape, queueItems, allItems, pinnedItems, showPinned, shown, kindList };
}
