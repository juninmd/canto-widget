import { useEffect, useRef, useState, type CSSProperties } from "react";
import { api, type AgendaItem } from "../../lib/api";
import { kindOf, toneOf } from "./alerts";
import { t } from "../../i18n";
import { TONE } from "./AlertStrip";
import { CrossIcon } from "../../components/Icons";
import AlertFx from "./AlertFx";
import WeatherAlertFx from "../weather/WeatherAlertFx";
import { overlayOpen, prRoom, useEnlarged } from "./enlarge";
import { alertFx } from "./alertFxSpec";
import { barStyle } from "./autoClose";
import { useAlertCards } from "./useAlertCards";
import { maxSize, useScreenRoom } from "../../lib/screenRoom";
import { Watermark } from "./ProviderMark";
import AlertCardView from "./AlertCardView";
import AlertStack from "./AlertStack";

type Props = {
  events: AgendaItem[];
  onDismiss: (id: string) => void;
  onCompleted?: () => void;
  onOpenModels?: () => void;
  onOpenNotes?: () => void;
};

/** The width at which the description of an event reads best; Rust narrows it to the screen. */
const READING = 760;
const TALLEST = 640;

/** Everything pending at once, as the user chose in Settings: one card per PR (default) or a capped stack. */
export default function Alert({ events, onDismiss, onCompleted, onOpenModels, onOpenNotes }: Props) {
  const { display, cards, left, setPaused, setReading, hide, closeCard, closeAll } = useAlertCards(events, onDismiss);
  // Sticky: a worse alert arriving must not swap the card under someone about to act on another one.
  const [picked, setPicked] = useState(() => cards[0]?.id ?? "");
  const card = cards.find((c) => c.id === picked) ?? cards[0];

  const { big, toggle: onBig } = useEnlarged(card?.id, setReading);
  const full = big && !!card?.ref;
  const screen = useScreenRoom();
  const wide = prRoom(screen, { x: 32, y: 48 });
  const room = full ? wide.height : Math.min(TALLEST, maxSize(screen.height, 40) ?? TALLEST);
  const width = full ? wide.width : big ? READING : undefined;

  useEffect(() => {
    if (card && card.id !== picked) setPicked(card.id);
  }, [card, picked]);

  // Only inside a window that already has focus: the pop-up never takes it, and asking for it from the page
  // would pull the foreground away from the game in front.
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (document.hasFocus() && !document.activeElement?.closest("[data-alert-strip]")) primary.current?.focus();
  }, [card?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && card && !overlayOpen()) closeCard(card);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [card, closeCard]);

  // The window hugs the card: it measures itself and Rust sizes the pop-up to it, so no empty space covers the corner.
  const frame = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = frame.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    // Layout size, not getBoundingClientRect: the entry animation scales the card to 98%, and measuring that
    // left the window a few pixels short, cutting off the card's top border.
    const fit = (entries: ResizeObserverEntry[]) => {
      const height = entries[0]?.borderBoxSize?.[0]?.blockSize ?? el.offsetHeight;
      void api.alertResize(Math.ceil(height), width).catch(() => {});
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [card?.id, width]);

  if (!card) return null;
  const event = card.head;
  const label = t("alert.dialogLabel", { kind: t(`alert.kind.${kindOf(event)}`), title: event.title });
  const tone = TONE[toneOf(event)];
  const fx = alertFx(event);
  // Red tone = something is wrong now: the border pulses and the sky gets more of everything.
  const severe = fx.intense && toneOf(event) === "danger";

  return (
    <div className="absolute inset-x-0 bottom-0 z-50 flex" style={full ? { height: room } : { maxHeight: room }}>
      <div
        ref={frame}
        role="alertdialog"
        aria-modal="true"
        aria-label={label}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocusCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && setPaused(true)}
        onBlurCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && setPaused(false)}
        style={{ "--wx-sky": fx.sky } as CSSProperties}
        className={`relative isolate flex w-full flex-col gap-2 overflow-hidden rounded-2xl border bg-panel p-3 text-fg shadow-2xl ${tone.border} has-[[data-quick-actions]]:min-h-80 has-[[data-snooze-menu]]:min-h-48 has-[[data-event-alert]]:[&>canvas]:opacity-40 ${fx.enter} ${severe ? "wx-severe" : ""}`}
      >
        {!full && <span aria-hidden="true" className="wx-sky pointer-events-none absolute inset-0 -z-20" />}
        {full ? null : fx.scene === "weather" ? (
          <WeatherAlertFx key={event.id + String(severe)} id={event.id} severe={severe} />
        ) : (
          <AlertFx key={event.id + fx.scene + String(fx.intense)} scene={fx.scene} tone={fx.tone} intense={fx.intense} />
        )}
        {severe && !full && <span aria-hidden="true" className="wx-alarm pointer-events-none absolute inset-0 -z-10 rounded-2xl" />}
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-current to-transparent opacity-10 ${tone.text}`} />
        {!full && <Watermark provider={card.provider} />}
        <button
          type="button"
          onClick={() => closeCard(card)}
          aria-label={t("alert.close")}
          title="Esc"
          className="absolute right-2 top-2 z-10 grid size-6 place-items-center rounded-md text-faint transition hover:bg-edge hover:text-fg"
        >
          <CrossIcon />
        </button>
        {display.mode === "stack" ? (
          <AlertStack
            cards={cards}
            layout={display.layout}
            left={left}
            autoClose={display.autoClose}
            onClose={closeCard}
            onCloseAll={closeAll}
            onCompleted={onCompleted}
            onOpenModels={onOpenModels}
            onOpenNotes={onOpenNotes}
          />
        ) : (
          <AlertCardView
            ref={primary}
            cards={cards}
            card={card}
            vertical={display.layout === "v"}
            big={big}
            onBig={onBig}
            onSelect={setPicked}
            onClose={closeCard}
            onHide={hide}
            onCloseAll={cards.length > 1 ? closeAll : undefined}
            onCompleted={onCompleted}
            onOpenModels={onOpenModels}
            onOpenNotes={onOpenNotes}
          />
        )}
        {display.autoClose && (
          <span
            aria-hidden="true"
            data-autoclose
            style={barStyle(left[card.id])}
            className={`pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-accent transition-transform duration-200 ease-linear ${display.mode === "stack" ? "hidden" : ""}`}
          />
        )}
      </div>
    </div>
  );
}
