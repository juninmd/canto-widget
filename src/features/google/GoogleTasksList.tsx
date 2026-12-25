import { useState } from "react";
import type { GTask } from "../../lib/api";
import { GoogleTaskCard, GoogleTaskRow } from "./GoogleTaskItem";
import type { GoogleTasks } from "./useGoogleTasks";
import { t } from "../../i18n";

type Props = { state: GoogleTasks; tasks: GTask[]; today: string; view: "list" | "grid"; className?: string };

/** The capture and the open tasks under it, as rows or cards. */
export default function GoogleTasksList({ state: g, tasks, today, view, className = "" }: Props) {
  const [withNotes, setWithNotes] = useState(g.draftNotes !== "");
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void g.add();
        }}
        className="flex flex-col gap-1"
      >
        <div className="flex items-center gap-1">
          <input
            value={g.draft}
            ref={g.field}
            onChange={(e) => g.setDraft(e.target.value)}
            readOnly={g.busy}
            aria-busy={g.busy}
            maxLength={1024}
            placeholder={t("gtasks.add")}
            aria-label={t("gtasks.add")}
            className="canto-field w-full rounded-lg border border-edge bg-panel px-2.5 py-1.5 text-xs text-fg outline-none placeholder:text-faint focus:border-accent"
          />
          <button
            type="button"
            aria-pressed={withNotes}
            onClick={() => setWithNotes(!withNotes)}
            className={`canto-hit shrink-0 rounded-md px-1.5 text-[11px] ${withNotes ? "bg-accent/15 text-accent" : "text-faint hover:text-fg"}`}
          >
            {t("gtasks.notesToggle")}
          </button>
        </div>
        {withNotes && (
          <textarea
            value={g.draftNotes}
            onChange={(e) => g.setDraftNotes(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                void g.add();
              }
            }}
            readOnly={g.busy}
            maxLength={8192}
            rows={3}
            placeholder={t("gtasks.notes")}
            aria-label={t("gtasks.notes")}
            className="canto-field w-full resize-y rounded-lg border border-edge bg-panel px-2.5 py-1.5 text-xs text-fg outline-none placeholder:text-faint focus:border-accent"
          />
        )}
      </form>
      {tasks.length === 0 && <p className="px-1 py-1 text-[11px] text-faint">{t("gtasks.empty")}</p>}
      <ul
        ref={g.list}
        className={`${className} ${view === "grid" ? "grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] content-start gap-1.5" : ""}`}
      >
        {tasks.map((task) =>
          view === "grid" ? (
            <GoogleTaskCard key={task.id} task={task} today={today} onComplete={(x) => void g.complete(x)} {...g.edit(task)} />
          ) : (
            <GoogleTaskRow
              key={task.id}
              task={task}
              today={today}
              onComplete={(x) => void g.complete(x)}
              expanded={expanded.has(task.id)}
              onToggle={() => toggle(task.id)}
              {...g.edit(task)}
            />
          ),
        )}
      </ul>
    </>
  );
}
