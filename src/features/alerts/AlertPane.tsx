import type { ComponentProps } from "react";
import AlertCardDetail from "./AlertCardDetail";
import { kindOf } from "./alerts";
import { TONE } from "./AlertStrip";
import { CrossIcon } from "../../components/Icons";
import { t } from "../../i18n";

type Props = Omit<ComponentProps<typeof AlertCardDetail>, "compact" | "onCloseAll"> & {
  /** Tallest it may get; past it the pane scrolls. */
  maxHeight: number;
  /** Inside the pill's panel, which already draws the surface. */
  bare?: boolean;
  /**
   * The quick actions open over the buttons and need room. Held by its bottom, the pane grows upward for them; held by
   * its top, the room is there from the start, or the button would leave the cursor and the menu would flicker.
   */
  up: boolean;
  /** Typing in a quick reply holds the pane open. */
  onHold: () => void;
};

/** The whole card of one alert, plain: no scene behind it and no pulsing border, whatever the tone. */
export default function AlertPane({ card, maxHeight, bare, up, onHold, ...actions }: Props) {
  const tone = TONE[card.tone];
  return (
    <div
      data-alert-pane
      role="group"
      aria-label={t("alert.dialogLabel", { kind: t(`alert.kind.${kindOf(card.head)}`), title: card.head.title })}
      onFocusCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && onHold()}
      style={{ maxHeight }}
      className={`relative flex w-[460px] max-w-full shrink-0 flex-col overflow-y-auto text-fg ${up ? "has-[[data-quick-actions]]:min-h-80" : "has-[[aria-haspopup=dialog]]:min-h-80"} ${bare ? "p-2" : `rounded-2xl border bg-panel p-3 motion-safe:animate-[pane-in_.16s_ease-out] ${tone.border}`}`}
    >
      <button
        type="button"
        onClick={() => actions.onClose(card)}
        aria-label={t("alert.close")}
        title={t("alert.close")}
        className="absolute right-2 top-2 z-10 grid size-7 place-items-center rounded-lg text-faint transition hover:bg-edge hover:text-fg"
      >
        <CrossIcon />
      </button>
      <AlertCardDetail key={card.id} card={card} compact {...actions} />
    </div>
  );
}
