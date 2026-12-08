import type { ReactNode } from "react";
import type { ClipItem } from "../../lib/api";
import { t } from "../../i18n";
import FoldBlock from "../../components/FoldBlock";

type Props = { items: ClipItem[]; card: (item: ClipItem) => ReactNode; /** Cards in two columns instead of one. */ grid?: boolean };

/** Pinned items first under "Fixados", the rest under "Recentes"; a group with nothing in it leaves no label. Each group folds to its title. */
export default function ClipGroups({ items, card, grid = false }: Props) {
  const groups = [
    { id: "pinned", label: t("clipui.pinned"), items: items.filter((i) => i.pinned) },
    { id: "recent", label: t("clipui.recent"), items: items.filter((i) => !i.pinned) },
  ].filter((g) => g.items.length > 0);
  return (
    <>
      {groups.map((g) => (
        <FoldBlock
          key={g.id}
          tab="clipboard"
          id={g.id}
          title={
            <>
              {g.label}
              <span className="font-mono normal-case opacity-75">{g.items.length}</span>
            </>
          }
        >
          <ul className={grid ? "grid grid-cols-2 gap-1.5 [&>li]:min-w-0" : "space-y-1.5"}>{g.items.map(card)}</ul>
        </FoldBlock>
      ))}
    </>
  );
}
