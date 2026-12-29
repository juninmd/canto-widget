import { useState } from "react";
import type { AlertCardData } from "./alertGroups";
import { backendOf, type PrInfo } from "./prInfo";
import { quickActionsOf } from "./quickActionsRules";
import QuickActions from "./QuickActions";
import { ZapIcon } from "./alertIcons";
import { t } from "../../i18n";

/** The "ações rápidas" button and its floating panel; nothing renders for an alert that has no quick action. */
export default function QuickMenu({ card, info, onDone, compact }: { card: AlertCardData; info: PrInfo; onDone: () => void; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  // A click pins the panel open, so moving off it while typing a reply never closes it.
  const [pinned, setPinned] = useState(false);
  const back = backendOf(card);
  if (quickActionsOf(card.head, back !== null).length === 0) return null;
  return (
    <span
      className="relative inline-flex"
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && !pinned && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        title={t("alert.qa")}
        aria-label={t("alert.qa")}
        onClick={() => {
          const close = open && pinned;
          setPinned(!close);
          setOpen(!close);
        }}
        className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-line/60 bg-edge text-[13px] text-fg transition hover:brightness-125 ${compact ? "w-8 justify-center" : "px-2.5"}`}
      >
        <ZapIcon />
        {!compact && <span className="hidden @[430px]:inline">{t("alert.qa")}</span>}
      </button>
      {open && (
        <QuickActions
          event={card.head}
          back={back}
          info={info}
          align={compact ? "right" : "left"}
          onClose={() => {
            setOpen(false);
            setPinned(false);
          }}
          onDone={() => {
            setOpen(false);
            onDone();
          }}
        />
      )}
    </span>
  );
}
