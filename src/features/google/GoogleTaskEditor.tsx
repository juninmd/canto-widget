import { useState } from "react";
import type { GTask } from "../../lib/api";
import { t } from "../../i18n";

type Props = { task: GTask; busy: boolean; onSave: (title: string, notes: string) => void; onCancel: () => void };

const FIELD = "canto-field w-full rounded-lg border border-edge bg-panel px-2 py-1 text-xs text-fg outline-none focus:border-accent";

/** Title and notes of one task in place. Ctrl+Enter saves, Escape gives up; an empty title cannot be saved. */
export default function GoogleTaskEditor({ task, busy, onSave, onCancel }: Props) {
  const [title, setTitle] = useState(task.title);
  const [notes, setNotes] = useState(task.notes);
  const ready = title.trim() !== "" && !busy;
  const save = () => ready && onSave(title.trim(), notes.trim());
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") onCancel();
    else if (e.key === "Enter" && (e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement)) {
      e.preventDefault();
      save();
    }
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      onKeyDown={keys}
      className="flex min-w-0 flex-1 flex-col gap-1"
    >
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        maxLength={1024}
        aria-label={t("gtasks.editTitle")}
        className={FIELD}
      />
      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        maxLength={8192}
        rows={4}
        placeholder={t("gtasks.notes")}
        aria-label={t("gtasks.notes")}
        className={`${FIELD} resize-y`}
      />
      <div className="flex justify-end gap-1">
        <button type="button" onClick={onCancel} className="canto-hit rounded-md px-2 text-[11px] text-muted hover:text-fg">
          {t("gtasks.cancel")}
        </button>
        <button type="submit" disabled={!ready} className="canto-hit rounded-md bg-accent/15 px-2 text-[11px] text-accent disabled:opacity-50">
          {t("gtasks.save")}
        </button>
      </div>
    </form>
  );
}
