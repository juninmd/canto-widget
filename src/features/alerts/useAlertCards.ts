import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api, type AgendaItem, type AlertOutcome } from "../../lib/api";
import { sortAlerts } from "./alerts";
import { buildCards, TONES, type AlertCardData } from "./alertGroups";
import { useAlertDisplay } from "./alertPrefs";
import { useAutoClose } from "./autoClose";
import { playAlert } from "./sound";

/** The pending alerts as cards, worst first, with every way out of them, the countdown and the sound of a new one. */
export function useAlertCards(events: AgendaItem[], onDismiss: (id: string) => void) {
  const display = useAlertDisplay();
  const items = useMemo(() => sortAlerts(events), [events]);
  // buildCards needs arrival order (what came later settles what); the cards on screen keep the sorted order.
  const cards = useMemo(() => {
    const shown = new Map(items.map((e, i) => [e.id, i]));
    const at = (c: AlertCardData) => Math.min(...c.events.map((e) => shown.get(e.id)!));
    return buildCards(events).sort((a, b) => TONES.indexOf(a.tone) - TONES.indexOf(b.tone) || at(a) - at(b));
  }, [events, items]);
  const seen = useRef(new Set<string>());
  const [paused, setPaused] = useState(false);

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

  return { display, cards, left, setPaused, hide, closeCard, closeAll };
}
