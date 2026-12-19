import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { api, type AgendaItem, type AlertOutcome } from "../../lib/api";
import { kindOf, sortAlerts, toneOf } from "./alerts";
import { playAlert } from "./sound";
import { t } from "../../i18n";
import { TONE } from "./AlertStrip";
import { CrossIcon } from "../../components/Icons";
import AlertFx from "./AlertFx";
import WeatherAlertFx from "../weather/WeatherAlertFx";
import { alertFx } from "./alertFxSpec";
import { buildCards, TONES, type AlertCardData } from "./alertGroups";
import { useAlertDisplay } from "./alertPrefs";
import { barStyle, useAutoClose } from "./autoClose";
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

/** Everything pending at once, as the user chose in Settings: one card per PR (default) or a capped stack. */
export default function Alert({ events, onDismiss, onCompleted, onOpenModels, onOpenNotes }: Props) {
  const display = useAlertDisplay();
  const items = useMemo(() => sortAlerts(events), [events]);
  // buildCards needs arrival order (what came later settles what); the cards on screen keep the sorted order.
  const cards = useMemo(() => {
    const shown = new Map(items.map((e, i) => [e.id, i]));
    const at = (c: AlertCardData) => Math.min(...c.events.map((e) => shown.get(e.id)!));
    return buildCards(events).sort((a, b) => TONES.indexOf(a.tone) - TONES.indexOf(b.tone) || at(a) - at(b));
  }, [events, items]);
  // Sticky: a worse alert arriving must not swap the card under someone about to act on another one.
  const [picked, setPicked] = useState(() => cards[0]?.id ?? "");
  const card = cards.find((c) => c.id === picked) ?? cards[0];
  const seen = useRef(new Set<string>());
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (card && card.id !== picked) setPicked(card.id);
  }, [card, picked]);

  // Forgetting it lets the same id ring again (a snooze firing, a service getting worse) with a sound.
  const hide = useCallback(
    (id: string) => {
      seen.current.delete(id);
      onDismiss(id);
    },
    [onDismiss],
  );

  const closeCard = useCallback(
    (c: AlertCardData, outcome?: AlertOutcome) => {
      c.events.forEach((e) => {
        void api.alertClose(e.id, outcome);
        hide(e.id);
      });
    },
    [hide],
  );

  const closeAll = useCallback(() => {
    void api.alertCloseAll();
    items.forEach((e) => hide(e.id));
  }, [items, hide]);

  const left = useAutoClose(
    cards.map((c) => c.id),
    {
      enabled: display.autoClose,
      seconds: display.seconds,
      paused,
      onExpire: (ids) => cards.filter((c) => ids.includes(c.id)).forEach((c) => closeCard(c)),
    },
  );

  // WKWebView suspends timers on an unfocused macOS window: Rust owns the deadline and closes the cards there.
  useEffect(() => {
    void api
      .alertAutoCloseSync({
        enabled: display.autoClose,
        seconds: display.seconds,
        paused,
        cards: cards.map((c) => ({ id: c.id, events: c.events.map((e) => e.id) })),
      })
      .catch(() => {});
  }, [cards, display.autoClose, display.seconds, paused]);

  // A sound only for an alert that wasn't on screen yet; the list refreshes whenever another one arrives.
  useEffect(() => {
    const fresh = items.some((e) => !seen.current.has(e.id));
    items.forEach((e) => seen.current.add(e.id));
    if (fresh) void playAlert();
  }, [items]);

  // Only inside a window that already has focus: the pop-up never takes it, and asking for it from the page
  // would pull the foreground away from the game in front.
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (document.hasFocus() && !document.activeElement?.closest("[data-alert-strip]")) primary.current?.focus();
  }, [card?.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && card) closeCard(card);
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
      void api.alertResize(Math.ceil(height)).catch(() => {});
    };
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [card?.id]);

  if (!card) return null;
  const event = card.head;
  const label = t("alert.dialogLabel", { kind: t(`alert.kind.${kindOf(event)}`), title: event.title });
  const tone = TONE[toneOf(event)];
  const fx = alertFx(event);
  // Red tone = something is wrong now: the border pulses and the sky gets more of everything.
  const severe = fx.intense && toneOf(event) === "danger";

  return (
    <div className="absolute inset-x-0 bottom-0 z-50 flex max-h-[640px]">
      <div
        ref={frame}
        role="alertdialog"
        aria-modal="true"
        aria-label={label}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocusCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && setPaused(true)}
        onBlurCapture={(e) => e.target instanceof HTMLElement && e.target.matches("textarea, input") && setPaused(false)}
        style={{ "--canto-sky": fx.sky } as CSSProperties}
        className={`relative isolate flex w-full flex-col gap-2 overflow-hidden rounded-2xl border bg-panel p-3 text-fg shadow-2xl ${tone.border} has-[[data-quick-actions]]:min-h-80 ${fx.enter} ${severe ? "canto-severe" : ""}`}
      >
        <span aria-hidden="true" className="canto-sky pointer-events-none absolute inset-0 -z-20" />
        {fx.scene === "weather" ? (
          <WeatherAlertFx key={event.id + String(severe)} id={event.id} severe={severe} />
        ) : (
          <AlertFx key={event.id + fx.scene + String(fx.intense)} scene={fx.scene} tone={fx.tone} intense={fx.intense} />
        )}
        {severe && <span aria-hidden="true" className="canto-alarm pointer-events-none absolute inset-0 -z-10 rounded-2xl" />}
        <span aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-current to-transparent opacity-10 ${tone.text}`} />
        <Watermark provider={card.provider} />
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
