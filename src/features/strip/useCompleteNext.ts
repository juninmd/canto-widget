import { useState } from "react";
import { emit } from "@tauri-apps/api/event";
import { TASKS_CHANGED_EVENT } from "../alerts/alertEvents";
import { api, todayLocal, type StripSnapshot } from "../../lib/api";

/** The first open task and the action that completes it from the pill. */
export function useCompleteNext(snap: StripSnapshot) {
  const [completing, setCompleting] = useState(false);
  // The id just completed: the card hides its button until a snapshot brings a different first task.
  const [doneId, setDoneId] = useState<string | null>(null);
  const next = snap.next_task && snap.next_task.id !== doneId ? snap.next_task : null;
  async function complete() {
    if (!next || completing) return;
    setCompleting(true);
    try {
      await api.taskComplete(next.id);
      setDoneId(next.id);
      // Rust only knows what the Tarefas tab last pushed, and that tab may not be on screen: read the day again here
      // so the card offers the real next task instead of going blank.
      const open = (await api.tasksForDay(todayLocal())).filter((t) => !t.done);
      const first = open[0];
      await api.badgeSetTasks(open.length, first ? { id: first.id, title: first.title } : null);
      await emit(TASKS_CHANGED_EVENT);
    } catch {
      /* a locked vault or a task already gone: the next snapshot shows the truth */
    } finally {
      setCompleting(false);
    }
  }
  return { next, completing, complete };
}
