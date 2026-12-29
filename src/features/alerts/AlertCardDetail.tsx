import { forwardRef } from "react";
import { isEvent, readsWide, type AlertCardData } from "./alertGroups";
import type { AlertOutcome } from "../../lib/api";
import AlertActions from "./AlertActions";
import CardBody, { type Reading } from "./CardBody";
import { NoteButton, useMeetingPrep } from "./meetingPrep";
import QuickMenu from "./QuickMenu";
import { kindOf } from "./alerts";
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

type Props = DetailActions & Reading & { card: AlertCardData; count: number };

/** Everything one alert says and does: its body, the PR's timeline and the buttons of its kind. */
const AlertCardDetail = forwardRef<HTMLButtonElement, Props>(function AlertCardDetail(
  { card, count, big, onBig, onClose, onHide, onCloseAll, onCompleted, onOpenModels, onOpenNotes },
  primary,
) {
  const info = usePrInfo(card);
  const prep = useMeetingPrep(kindOf(card.head) === "meeting" ? card.head : null);
  return (
    <div data-detail className={`min-w-0 flex-1 gap-2 ${readsWide(card) ? "flex min-h-0 flex-col justify-between" : "grid grid-rows-[1fr_auto]"}`}>
      <CardBody card={card} info={info} prep={prep} big={big} onBig={onBig} onOpenNotes={onOpenNotes} />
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
            {isEvent(card) ? (
              <NoteButton prep={prep} crowded={!!onCloseAll} onOpenNotes={onOpenNotes} />
            ) : (
              <QuickMenu card={card} info={info} onDone={() => onClose(card, "done")} />
            )}
            {card.ref && (
              <button
                type="button"
                onClick={() => onClose(card)}
                aria-label={t("alert.dismissPr", { kind: card.ref.provider === "gitlab" ? "MR" : "PR" })}
                className="ml-auto inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-lg px-3 text-[13px] text-muted transition hover:bg-edge hover:text-fg"
              >
                {t("alert.dismiss")}
              </button>
            )}
          </>
        }
      />
    </div>
  );
});

export default AlertCardDetail;
