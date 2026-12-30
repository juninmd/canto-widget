import { api } from "../../lib/api";
import { addDays, mondayOf } from "../planner/plannerView";

export type NoteLinkJump = { target: "tasks" | "planner" | "agenda"; itemId: string; day?: string };

/**
 * Turns a note's link chip into a tab jump: an event opens on the agenda; a task opens on Tasks,
 * or on the Planner when it moved to another day of the current week. Lookup failures leave the plain tab.
 */
export async function resolveNoteLink(kind: "task" | "event", id: string, today: string): Promise<NoteLinkJump> {
  if (kind === "event") return { target: "agenda", itemId: id };
  try {
    const dayTasks = await api.tasksForDay(today);
    if ((dayTasks ?? []).some((task) => task.id === id)) return { target: "tasks", itemId: id };
    const start = mondayOf(today);
    const week = await api.tasksRange(start, addDays(start, 6));
    const moved = (week ?? []).flatMap((group) => group.tasks).find((task) => task.id === id);
    if (moved) return { target: "planner", itemId: id, day: moved.day };
  } catch {
    // A missing vault answer only costs the exact selection; the tab still opens below.
  }
  return { target: "tasks", itemId: id };
}
