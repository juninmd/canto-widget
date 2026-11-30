import { forwardRef, useState } from "react";
import type { AlertCardData, Provider } from "./alertGroups";
import { api } from "../../lib/api";
import AlertActions from "./AlertActions";
import CardBody from "./CardBody";
import CardStrip from "./CardStrip";
import QuickMenu from "./QuickMenu";
import { usePrInfo } from "./prInfo";
import { t } from "../../i18n";

type Props = {
  cards: AlertCardData[];
  card: AlertCardData;
  vertical: boolean;
  onSelect: (id: string) => void;
  onClose: (card: AlertCardData, outcome?: Parameters<typeof api.alertClose>[1]) => void;
  onHide: (id: string) => void;
  onCloseAll?: () => void;
  onCompleted?: () => void;
  onOpenModels?: () => void;
  onOpenNotes?: () => void;
};

/** The official layout: a strip of tabs grouped by origin, and the selected PR as one card with its whole timeline. */
const AlertCardView = forwardRef<HTMLButtonElement, Props>(function AlertCardView(
  { cards, card, vertical, onSelect, onClose, onHide, onCloseAll, onCompleted, onOpenModels, onOpenNotes },
  primary,
) {
  const [collapsed, setCollapsed] = useState<ReadonlySet<Provider>>(new Set());
  const info = usePrInfo(card);
  const toggle = (p: Provider) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(p) ? next.delete(p) : next.add(p);
      return next;
    });

  const detail = (
    <div data-detail className="grid min-w-0 flex-1 grid-rows-[1fr_auto] gap-2">
      <CardBody card={card} info={info} onOpenNotes={onOpenNotes} />
      <AlertActions
        ref={primary}
        event={card.head}
        onDismiss={(outcome) => onClose(card, outcome)}
        onHide={() => onHide(card.head.id)}
        onCloseAll={onCloseAll}
        count={cards.length}
        hideClose
        wrap={vertical}
        onCompleted={onCompleted}
        onOpenModels={onOpenModels}
        extra={
          <>
            <QuickMenu card={card} info={info} onDone={() => onClose(card, "done")} />
            {card.ref && (
              <button
                type="button"
                onClick={() => onClose(card)}
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg border border-line/60 bg-edge px-3 text-[13px] text-fg transition hover:brightness-125"
              >
                {t("alert.dismissPr", { kind: card.ref.provider === "gitlab" ? "MR" : "PR" })}
              </button>
            )}
          </>
        }
      />
    </div>
  );

  if (cards.length < 2) return detail;
  const strip = <CardStrip cards={cards} selected={card.id} onSelect={onSelect} vertical={vertical} collapsed={collapsed} onToggle={toggle} />;
  return vertical ? (
    <div className="flex min-h-0 min-w-0 flex-1 gap-3 pr-0">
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
