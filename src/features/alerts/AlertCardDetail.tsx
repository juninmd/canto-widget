import { forwardRef } from "react";
import type { AlertCardData } from "./alertGroups";
import type { AlertOutcome } from "../../lib/api";
import AlertActions from "./AlertActions";
import CardBody from "./CardBody";
import QuickMenu from "./QuickMenu";
import { usePrInfo } from "./prInfo";
import { t } from "../../i18n";

export type DetailActions = {
  onClose: (card: AlertCardData, outcome?: AlertOutcome) => void;
  onHide: (id: string) => void;
  onCloseAll?: () => void;
  onCompleted?: () => void;
  onOpenModels?: () => void;
  onOpenNotes?: () => void;
};

type Props = DetailActions & { card: AlertCardData; count: number; compact: boolean };

/** Everything one alert says and does: its body, the PR's timeline and the buttons of its kind. */
const AlertCardDetail = forwardRef<HTMLButtonElement, Props>(function AlertCardDetail(
  { card, count, compact, onClose, onHide, onCloseAll, onCompleted, onOpenModels, onOpenNotes },
  primary,
) {
  const info = usePrInfo(card);
  return (
    <div data-detail className="grid min-w-0 flex-1 grid-rows-[1fr_auto] gap-2">
      <CardBody card={card} info={info} onOpenNotes={onOpenNotes} />
      <AlertActions
        ref={primary}
        event={card.head}
        onDismiss={(outcome) => onClose(card, outcome)}
        onHide={() => onHide(card.head.id)}
        onCloseAll={onCloseAll}
        count={count}
        hideClose
        onCompleted={onCompleted}
        onOpenModels={onOpenModels}
        extra={
          <>
            <QuickMenu card={card} info={info} compact={compact} onDone={() => onClose(card, "done")} />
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
});

export default AlertCardDetail;
