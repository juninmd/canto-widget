import { useEffect, useRef } from "react";
import { api, errText } from "../../lib/api";
import { saveView } from "./agendaView";
import { savePicked } from "./agendaPicked";

type Args = {
  event?: string;
  meet?: string;
  seq?: number;
  show: (id: string) => void;
  onError: (message: string) => void;
};

/** A global-search jump to an agenda event: today's day view, that event open, and its Meet link when present. */
export function useEventJump({ event, meet, seq, show, onError }: Args) {
  const latest = useRef({ show, onError });
  latest.current = { show, onError };
  useEffect(() => {
    if (!event) return;
    saveView("today");
    savePicked(null);
    latest.current.show(event);
    if (meet) void api.openLink(meet).catch((e) => latest.current.onError(errText(e)));
    const frame = requestAnimationFrame(() => {
      const card = Array.from(document.querySelectorAll<HTMLElement>("[data-event-id]")).find((el) => el.dataset.eventId === event);
      card?.scrollIntoView?.({ block: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [event, meet, seq]);
}
