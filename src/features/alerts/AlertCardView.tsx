import { forwardRef, useState } from "react";
import type { AlertCardData, Provider } from "./alertGroups";
import AlertCardDetail, { type DetailActions } from "./AlertCardDetail";
import type { Reading } from "./CardBody";
import CardStrip from "./CardStrip";

type Props = DetailActions & Reading & {
  cards: AlertCardData[];
  card: AlertCardData;
  vertical: boolean;
  onSelect: (id: string) => void;
};

/** The official layout: a strip of tabs grouped by origin, and the selected PR as one card with its whole timeline. */
const AlertCardView = forwardRef<HTMLButtonElement, Props>(function AlertCardView(
  { cards, card, vertical, big, onBig, onSelect, onClose, onHide, onCloseAll, onCompleted, onOpenModels, onOpenNotes },
  primary,
) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<Provider>>(new Set());
  const toggle = (p: Provider) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });

  const detail = (
    <AlertCardDetail
      ref={primary}
      card={card}
      count={cards.length}
      big={big}
      onBig={onBig}
      onClose={onClose}
      onHide={onHide}
      onCloseAll={onCloseAll}
      onCompleted={onCompleted}
      onOpenModels={onOpenModels}
      onOpenNotes={onOpenNotes}
    />
  );

  if (cards.length < 2 || (big && card.ref)) return detail;
  const strip = <CardStrip cards={cards} selected={card.id} onSelect={onSelect} vertical={vertical} collapsed={collapsed} onToggle={toggle} />;
  return vertical ? (
    <div className="flex min-h-0 min-w-0 flex-1 gap-3 pr-0 [--read-l:0px]">
      {strip}
      {detail}
    </div>
  ) : (
    <>
      {strip}
      {detail}
    </>
  );
});

export default AlertCardView;
