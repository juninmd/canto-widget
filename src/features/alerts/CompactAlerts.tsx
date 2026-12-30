import { useEffect, useRef, useState } from "react";
import { api, type AgendaItem } from "../../lib/api";
import { opensOnArrival, ROWS_SHOWN } from "./alertRows";
import type { DetailActions } from "./AlertCardDetail";
import AlertPane from "./AlertPane";
import AlertRow from "./AlertRow";
import { prRoom, useEnlarged, WORTH } from "./enlarge";
import { useAlertCards } from "./useAlertCards";
import { useAlertHover } from "./useAlertHover";
import { useAlertSide } from "./useAlertSide";
import { useArrivals } from "./useArrivals";
import { useScreenRoom } from "../../lib/screenRoom";
import { CrossIcon } from "../../components/Icons";
import { t } from "../../i18n";

type Props = Pick<DetailActions, "onCompleted" | "onOpenModels" | "onOpenNotes"> & {
  events: AgendaItem[];
  onDismiss: (id: string) => void;
  /** Rows that stay, or rows that shrink to icons on the screen edge. */
  edge: boolean;
};

/** Rows and pane side by side, with their margins; a narrower screen stacks them. */
const WIDE_PX = 980;
const ROWS_PX = 460;
const TALLEST = 640;

const FOOT = "inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs text-fg transition hover:bg-hover";

/** The pop-up at its quietest: small rows in the corner, and the details beside the one under the cursor. */
export default function CompactAlerts({ events, onDismiss, edge, ...openers }: Props) {
  const { display, cards, left, setPaused, setReading, hide, closeCard, closeAll } = useAlertCards(events, onDismiss);
  const { open, pinned, pin, toggle, hover, arrive, pointer } = useAlertHover(cards.map((c) => c.id), setPaused);
  const fresh = useArrivals(cards, (arrived) => {
    const first = arrived.find((c) => opensOnArrival(c, display.arrive));
    if (first) arrive(first.id);
  });
  const [all, setAll] = useState(false);
  const screen = useScreenRoom();
  const root = useRef<HTMLElement>(null);
  const intoPane = useRef(false);

  // The window takes the size of what is drawn, so the rest of the corner stays clickable.
  const some = cards.length > 0;
  const side = useAlertSide(some);
  useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => void api.alertResize(Math.ceil(el.offsetHeight), Math.ceil(el.offsetWidth), edge).catch(() => {}));
    observer.observe(el);
    return () => observer.disconnect();
  }, [edge, some]);

  // Only a pinned alert takes the keyboard: hovering or ringing must never steal it from the app in front.
  const held = useRef(false);
  useEffect(() => {
    if (held.current === pinned) return;
    held.current = pinned;
    void api.stripFocus(pinned).catch(() => {});
  }, [pinned]);

  useEffect(() => {
    const wanted = pinned && intoPane.current;
    intoPane.current = false;
    if (wanted) root.current?.querySelector<HTMLElement>("[data-actions] button")?.focus();
  }, [open, pinned]);

  const card = cards.find((c) => c.id === open);
  const { big: wanted, toggle: enlarge } = useEnlarged(card?.id, setReading);
  if (!some) return null;
  const shown = edge || all ? cards : cards.slice(0, ROWS_SHOWN);
  const stacked = screen.width > 0 && screen.width < WIDE_PX;
  const room = Math.min(TALLEST, Math.max(240, (screen.height || TALLEST) - 130));
  const beside = screen.width > 0 ? screen.width - (stacked ? 32 : ROWS_PX) : undefined;
  const full = prRoom(screen, { x: 32, y: 48 });
  const roomy = (card?.ref ? full.width : (beside ?? WORTH)) >= WORTH;
  const big = wanted && roomy;
  const alone = big && !!card?.ref;
  const start = side === "left";
  return (
    <section
      ref={root}
      data-alerts={edge ? "edge" : "line"}
      aria-label={t("alert.strip")}
      {...pointer}
      className={`absolute bottom-0 flex w-max gap-2 ${start ? "left-0" : "right-0"} ${stacked ? `flex-col-reverse ${start ? "items-start" : "items-end"}` : `items-end ${start ? "" : "flex-row-reverse"}`}`}
    >
      <div hidden={alone} className={`flex min-h-0 flex-col gap-1.5 overflow-y-auto ${start ? "items-start" : "items-end"}`} style={{ maxHeight: stacked ? room / 2 : room }}>
        {shown.map((c) => (
          <AlertRow
            key={c.id}
            card={c}
            avatar={display.avatar}
            open={c.id === open}
            icon={edge && !fresh.has(c.id)}
            left={display.autoClose ? (left[c.id] ?? 1) : undefined}
            onToggle={(keyboard) => {
              intoPane.current = keyboard;
              toggle(c.id);
            }}
            onFocus={() => hover(c.id)}
            onClose={(outcome) => closeCard(c, outcome)}
          />
        ))}
        {cards.length > 1 && (
          <div className="flex shrink-0 gap-1 rounded-xl border border-edge bg-panel p-1">
            {!edge && cards.length > ROWS_SHOWN && (
              <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className={FOOT}>
                {all ? t("alert.fewer") : t("alert.moreRows", { n: cards.length - ROWS_SHOWN })}
              </button>
            )}
            <button type="button" onClick={closeAll} aria-label={t("alert.closeAll")} title={t("alert.closeAll")} className={FOOT}>
              <CrossIcon />
              {!edge && t("alert.closeAll")}
              {!edge && <span className="tnum text-muted">{cards.length}</span>}
            </button>
          </div>
        )}
      </div>
      {card && <AlertPane up card={card} count={cards.length} big={big} onBig={roomy ? enlarge : undefined} maxHeight={alone ? full.height : stacked ? room / 2 : room} maxWidth={alone ? full.width : beside} onHold={() => pin(card.id)} onClose={closeCard} onHide={hide} {...openers} />}
      <p role="status" className="sr-only">
        {cards.filter((c) => fresh.has(c.id)).map((c) => c.head.title).join(", ")}
      </p>
    </section>
  );
}
