import { useState, type ComponentProps } from "react";
import AlertCardDetail from "./AlertCardDetail";
import { readsWide } from "./alertGroups";
import { kindOf } from "./alerts";
import { TONE } from "./AlertStrip";
import type { Tone } from "./alerts";
import { CrossIcon } from "../../components/Icons";
import { t } from "../../i18n";

type Props = Omit<ComponentProps<typeof AlertCardDetail>, "big" | "onBig" | "onCloseAll"> & {
  /** Tallest it may get; past it the pane scrolls. */
  maxHeight: number;
  /** Widest the screen leaves beside the rows; a pull request or an event takes up to `READING` of it. */
  maxWidth?: number;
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

/** Most alerts, one with a text to read, and that one enlarged. */
const PLAIN = 460;
const TEXT = 520;
const READING = 760;
/** Under this the enlarged pane would not be worth its button. */
const WORTH = 600;
const SOFT: Record<Tone, string> = { danger: "border-danger/55", warn: "border-warn/55", accent: "border-accent/55", muted: "border-muted/55" };

/** The whole card of one alert, plain: no scene behind it and no pulsing border, whatever the tone. */
export default function AlertPane({ card, maxHeight, maxWidth = READING, bare, up, onHold, ...actions }: Props) {
  const [wide, setWide] = useState("");
  const big = wide === card.id && maxWidth >= WORTH;
  const width = Math.min(maxWidth, !readsWide(card) ? PLAIN : big ? READING : TEXT);
  return (
    <div
      data-alert-pane
      role="group"
      aria-label={t("alert.dialogLabel", { kind: t(`alert.kind.${kindOf(card.head)}`), title: card.head.title })}
      onFocusCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && onHold()}
      style={{ maxHeight, width }}
      className={`relative flex max-w-full shrink-0 flex-col overflow-y-auto text-fg has-[[data-snooze-menu]]:min-h-48 ${up ? "has-[[data-quick-actions]]:min-h-80" : "has-[[aria-haspopup=dialog]]:min-h-80"} ${bare ? "p-2 [--read-l:.5rem] [--read-r:.5rem]" : `rounded-2xl border bg-panel p-3 motion-safe:animate-[pane-in_.16s_ease-out] ${readsWide(card) ? SOFT[card.tone] : TONE[card.tone].border}`}`}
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
      <AlertCardDetail
        key={card.id}
        card={card}
        big={big}
        onBig={maxWidth >= WORTH ? () => (setWide(big ? "" : card.id), onHold()) : undefined}
        {...actions}
      />
    </div>
  );
}
