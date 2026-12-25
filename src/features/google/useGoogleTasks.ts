import { useCallback, useEffect, useRef, useState } from "react";
import { api, errText, type GTask } from "../../lib/api";

/** Open tasks of the default Google Tasks list and what can be done to them, shared by the Tasks section and the own tab.
 *  `error` is only about loading; a failed action goes to `onError` and leaves the list on screen. */
export function useGoogleTasks(onError: (message: string) => void) {
  const [tasks, setTasks] = useState<GTask[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [draftNotes, setDraftNotes] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTasks(await api.gtasksList());
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const add = async () => {
    const title = draft.trim();
    if (!title || busy) return;
    setBusy(true);
    try {
      const task = await api.gtasksAdd(title, draftNotes.trim());
      setTasks((list) => [...(list ?? []), task]);
      setDraft("");
      setDraftNotes("");
    } catch (e) {
      onError(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const save = async (task: GTask, title: string, notes: string) => {
    if (busy) return;
    setBusy(true);
    try {
      const saved = await api.gtasksUpdate(task.id, title, notes);
      setTasks((list) => list?.map((x) => (x.id === task.id ? saved : x)) ?? null);
      setEditing(null);
    } catch (e) {
      onError(errText(e));
    } finally {
      setBusy(false);
    }
  };
  const edit = (task: GTask) => ({
    editing: editing === task.id,
    busy,
    onEdit: () => setEditing(task.id),
    onCancel: () => setEditing(null),
    onSave: (title: string, notes: string) => void save(task, title, notes),
  });
  const complete = async (task: GTask) => {
    // The checked row leaves under the focus: hand it to the next row's box, the previous one's, or the capture.
    const boxes = [...(list.current?.querySelectorAll<HTMLButtonElement>("button[data-gtask-done]") ?? [])];
    const at = boxes.findIndex((b) => b.dataset.gtaskDone === task.id);
    if (at >= 0 && boxes[at] === document.activeElement) (boxes[at + 1] ?? boxes[at - 1] ?? field.current)?.focus();
    setTasks((list) => list?.filter((x) => x.id !== task.id) ?? null);
    try {
      await api.gtasksComplete(task.id);
    } catch (e) {
      onError(errText(e));
      void load();
    }
  };

  return { tasks, error, loading, load, draft, setDraft, draftNotes, setDraftNotes, busy, field, list, add, edit, complete };
}

export type GoogleTasks = ReturnType<typeof useGoogleTasks>;
