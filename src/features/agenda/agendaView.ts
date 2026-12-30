const KEY = "canto.agendaView";

export type AgendaView = "today" | "week" | "meetings";

/** The old list and day views merged into one; whoever had either saved lands on it. */
export const readView = (): AgendaView => {
  const saved = localStorage.getItem(KEY);
  return saved === "week" || saved === "meetings" ? saved : "today";
};

export const saveView = (view: AgendaView) => localStorage.setItem(KEY, view);
