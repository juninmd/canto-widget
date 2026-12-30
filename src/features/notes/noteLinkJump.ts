import { api } from "../../lib/api";

export type NoteLinkJump = { target: "tasks" | "planner" | "agenda"; itemId: string; day?: string };

/**
 * Turns a note's link chip into a tab jump: an event opens on the agenda; a task opens on Tasks,
 * or on the Planner when it lives on another day. Lookup failures leave the plain tab.
 */
export async function resolveNoteLink(kind: "task" | "event", id: string, today: string): Promise<NoteLinkJump> {
  if (kind === "event") return { target: "agenda", itemId: id };
  try {
    const dayTasks = await api.tasksForDay(today);
    if ((dayTasks ?? []).some((task) => task.id === id)) return { target: "tasks", itemId: id };
    const hit = (await api.taskFind(id, 1))?.find((task) => task.id === id);
    if (hit && hit.day !== today) return { target: "planner", itemId: id, day: hit.day };
  } catch {
    // A missing vault answer only costs the exact selection; the tab still opens below.
  }
  return { target: "tasks", itemId: id };
}
