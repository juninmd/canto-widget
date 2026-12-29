import { useEffect, useState } from "react";
import { api, type AgendaItem } from "../../lib/api";
import { INVITE_PREFIX } from "./alerts";

/** What already takes the time of an invite: timed events the user is going to, never the invite itself. */
export function clashesOf(invite: AgendaItem, items: AgendaItem[]): AgendaItem[] {
  const id = invite.id.slice(INVITE_PREFIX.length);
  const [from, to] = [new Date(invite.start).getTime(), new Date(invite.end).getTime()];
  if (invite.all_day || !(to > from)) return [];
  return items
    .filter((e) => e.id !== id && !e.all_day && e.response !== "declined" && e.response !== "needsAction")
    .filter((e) => new Date(e.start).getTime() < to && new Date(e.end).getTime() > from)
    .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
}

/** Read once per invite; a locked vault, no network or any other failure just says nothing. */
export function useInviteClash(event: AgendaItem, on: boolean): AgendaItem[] {
  const [clashes, setClashes] = useState<AgendaItem[]>([]);
  useEffect(() => {
    setClashes([]);
    const [start, end] = [new Date(event.start), new Date(event.end)];
    if (!on || event.all_day || !(end > start)) return;
    let live = true;
    api
      .agendaToday(start.toISOString(), end.toISOString())
      .then((items) => live && setClashes(clashesOf(event, items ?? [])))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [event.id, event.start, event.end, on]);
  return clashes;
}
