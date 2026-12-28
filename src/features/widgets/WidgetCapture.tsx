import { useRef, useState, type FormEvent } from "react";
import { emit } from "@tauri-apps/api/event";
import { api, errText, todayLocal } from "../../lib/api";
import { t } from "../../i18n";
import { TASKS_CHANGED_EVENT } from "../alerts/alertEvents";
import { parseQuickTask } from "../tasks/quickAdd";

const SAVED_MS = 1800;

/** Enter saves a task, with the same shortcuts as the Tarefas tab ("amanhã às 9h !alta"). */
export default function WidgetCapture() {
  const [text, setText] = useState("");
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null);
  // A ref, not the state: two Enters in the same frame would both save.
  const busy = useRef(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    const quick = parseQuickTask(text.trim());
    if (!quick.title.trim() || busy.current) return;
    busy.current = true;
    try {
      const task = await api.taskAdd(quick.title, quick.day ?? todayLocal());
      // Saved from here on: a time or a priority that fails must not leave the text there to be saved twice.
      setText("");
      if (quick.time) await api.taskSetSchedule(task.id, quick.time, null);
      if (quick.priority) await api.taskSetPriority(task.id, quick.priority);
      setNote({ text: t("widgets.saved"), bad: false });
      setTimeout(() => setNote(null), SAVED_MS);
    } catch (err) {
      setNote({ text: errText(err), bad: true });
    } finally {
      busy.current = false;
      void emit(TASKS_CHANGED_EVENT).catch(() => {});
    }
  }

  return (
    <li className="px-1.5 py-1">
      <form onSubmit={(e) => void save(e)}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={200}
          aria-label={t("widgets.newTask")}
          placeholder={t("widgets.newTaskHint")}
          className="w-full rounded-md border border-line bg-ink px-2 py-1 text-xs text-fg outline-none placeholder:text-faint focus:border-accent"
        />
      </form>
      <p role="status" className={`truncate text-[11px] ${note?.bad ? "text-danger" : "text-ok"}`}>
        {note?.text}
      </p>
    </li>
  );
}
