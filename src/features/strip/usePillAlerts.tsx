import { useCallback, useEffect, useRef, useState } from "react";
import { alertOpeners } from "../alerts/alertOpeners";
import AuthorFace from "../alerts/AuthorFace";
import { prRoom, useEnlarged, WORTH } from "../alerts/enlarge";
import { usePrAuthor } from "../alerts/prAuthor";
import AlertPane from "../alerts/AlertPane";
import AlertRow from "../alerts/AlertRow";
import { TONE } from "../alerts/AlertStrip";
import { opensOnArrival, rowTitle, rowWhen } from "../alerts/alertRows";
import { useAlertCards } from "../alerts/useAlertCards";
import { useAlertFeed } from "../alerts/useAlertFeed";
import { useAlertHover } from "../alerts/useAlertHover";
import { useArrivals } from "../alerts/useArrivals";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { t } from "../../i18n";
import type { PillAlertParts } from "./StripGlance";

/** List and pane side by side; a narrower screen stacks them. */
const WIDE_PX = 850;
const TALLEST = 560;
/** What the list takes beside the pane, and the margins around both. */
const LIST_PX = 308;
const MARGINS = 50;

/** The pending alerts on the pill: the title as one arrives, then a counter, and the list with the details on demand. */
export function usePillAlerts(on: boolean, pinned: boolean, up: boolean, scale = 100) {
  const { alerts, drop } = useAlertFeed({ active: on });
  const { display, cards, left, setPaused, setReading, hide, closeCard, closeAll } = useAlertCards(alerts, drop);
  const hover = useAlertHover(cards.map((c) => c.id), setPaused);
  const screen = useScreenRoom();
  const [arrived, setArrived] = useState(false);
  const [day, setDay] = useState(false);
  const visited = useRef(false);
  const fresh = useArrivals(cards, (batch) => {
    const first = batch.find((c) => opensOnArrival(c, display.arrive));
    if (!first) return;
    hover.arrive(first.id);
    visited.current = false;
    setDay(false);
    setArrived(true);
  });
  const settle = useCallback(() => setArrived(false), []);
  const enter = useCallback(() => void (visited.current = true), []);
  // macOS repeats "outside" twice a second: what opened by itself waits for the cursor to come and go.
  const leave = useCallback(() => void (visited.current && setArrived(false)), []);
  const count = cards.length;
  useEffect(() => {
    if (count > 0) return;
    setArrived(false);
    setDay(false);
  }, [count]);

  const current = cards.find((c) => c.id === hover.open) ?? cards[0];
  const { big: wanted, toggle: enlarge } = useEnlarged(current?.id, setReading);
  const headline = cards.find((c) => fresh.has(c.id));
  const face = usePrAuthor(headline, display.avatar !== "none");
  const parts = (open: boolean, onToggle: () => void): PillAlertParts => {
    if (count === 0) return {};
    const showing = open && !day;
    const chip = (
      <button
        type="button"
        data-nav
        data-alert-chip
        aria-pressed={showing}
        aria-label={t("app.bell", { n: count })}
        title={t("alert.strip")}
        onClick={() => {
          if (open) return setDay(showing);
          setDay(false);
          onToggle();
        }}
        className={`canto-hit tnum mx-1 grid h-5 min-w-5 shrink-0 place-items-center rounded-full border bg-panel px-1.5 text-[11px] font-semibold ${TONE[cards[0].tone].border} ${TONE[cards[0].tone].text} aria-pressed:bg-hover`}
      >
        {count}
      </button>
    );
    const card = current;
    const full = prRoom(screen, { x: MARGINS, y: 110 }, scale);
    const stacked = screen.width > 0 && screen.width < WIDE_PX;
    const room = Math.min(TALLEST, Math.max(240, (screen.height || TALLEST) - 130));
    const beside = maxSize(screen.width, MARGINS + (count > 1 && !stacked ? LIST_PX : 0), scale);
    const roomy = (card.ref ? full.width : (beside ?? WORTH)) >= WORTH;
    const big = wanted && roomy;
    const alone = big && !!card.ref;
    return {
      chip,
      headline: headline && !open && (
        <>
          {face && display.avatar === "left" && <AuthorFace who={face} size="sm" />}
          <span aria-hidden className={`size-2 shrink-0 rounded-full ${TONE[headline.tone].dot}`} />
          <span className="max-w-72 truncate font-semibold text-fg">{rowTitle(headline)}</span>
          <span className="tnum text-muted">{rowWhen(headline)}</span>
          {face && display.avatar === "right" && <AuthorFace who={face} size="sm" />}
        </>
      ),
      panel: showing && (
        <section data-alerts="pill" aria-label={t("alert.strip")} {...hover.pointer} className={`flex gap-2 p-2 ${stacked ? "flex-col" : up ? "items-end" : "items-start"}`}>
          {count > 1 && !alone && (
            <div className="flex w-[300px] shrink-0 flex-col gap-0.5 overflow-y-auto" style={{ maxHeight: stacked ? room / 2 : room }}>
              {cards.map((c) => (
                <AlertRow
                  key={c.id}
                  bare
                  avatar={display.avatar}
                  card={c}
                  open={c.id === card.id}
                  left={display.autoClose ? (left[c.id] ?? 1) : undefined}
                  onToggle={() => hover.toggle(c.id)}
                  onFocus={() => hover.hover(c.id)}
                  onClose={(outcome) => closeCard(c, outcome)}
                />
              ))}
              <button type="button" data-nav onClick={closeAll} aria-label={t("alert.closeAll")} className="canto-hit sticky bottom-0 mt-1 flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-edge text-xs text-fg transition hover:brightness-125">
                {t("alert.closeAll")} <span className="tnum text-muted">{count}</span>
              </button>
            </div>
          )}
          <AlertPane bare up={up} card={card} count={count} big={big} onBig={roomy ? enlarge : undefined} maxHeight={alone ? full.height : stacked ? room / 2 : room} maxWidth={alone ? full.width : beside} onHold={() => hover.pin(card.id)} onClose={closeCard} onHide={hide} {...alertOpeners} />
        </section>
      ),
    };
  };
  return { arrived: arrived && count > 0 && !pinned, fresh: !!headline, settle, enter, leave, parts };
}
