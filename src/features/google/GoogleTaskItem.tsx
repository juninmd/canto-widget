import type { GTask } from "../../lib/api";
import { dueDay, isLate } from "./google";
import { t } from "../../i18n";
import GoogleTaskEditor from "./GoogleTaskEditor";

type Props = {
  task: GTask;
  today: string;
  onComplete: (task: GTask) => void;
  expanded?: boolean;
  onToggle?: () => void;
  editing?: boolean;
  busy?: boolean;
  onEdit?: () => void;
  onSave?: (title: string, notes: string) => void;
  onCancel?: () => void;
};

/** Titles this long get cut by the one-line row, so the row offers to open them. */
const LONG_TITLE = 48;
export const hasMore = (task: GTask) => task.notes.trim() !== "" || task.title.length > LONG_TITLE;

function Box({ task, onComplete }: Pick<Props, "task" | "onComplete">) {
  return (
    <button
      type="button"
      data-gtask-done={task.id}
      onClick={() => onComplete(task)}
      aria-label={t("gtasks.complete", { title: task.title })}
      className="canto-hit group grid shrink-0 place-items-center"
    >
      <span aria-hidden="true" className="size-3.5 rounded-[4px] border-[1.5px] border-faint group-hover:border-accent" />
    </button>
  );
}

function EditButton({ task, onEdit }: Pick<Props, "task" | "onEdit">) {
  if (!onEdit) return null;
  return (
    <button
      type="button"
      onClick={onEdit}
      aria-label={t("gtasks.editOf", { title: task.title })}
      className="canto-hit shrink-0 rounded-md px-1 text-[11px] text-faint hover:text-fg"
    >
      {t("gtasks.edit")}
    </button>
  );
}

function Editing({ task, busy, onSave, onCancel }: Props) {
  return <GoogleTaskEditor task={task} busy={!!busy} onSave={(a, b) => onSave?.(a, b)} onCancel={() => onCancel?.()} />;
}

function Due({ task, today }: Pick<Props, "task" | "today">) {
  if (!task.due) return null;
  return (
    <span className={`shrink-0 rounded-md px-1.5 text-[10px] ${isLate(task.due, today) ? "bg-danger/15 text-danger" : "bg-edge/60 text-muted"}`}>
      {dueDay(task.due)}
    </span>
  );
}

/** One line per task; the text opens to the whole title and notes on demand. */
export function GoogleTaskRow(props: Props) {
  const { task, today, onComplete, expanded = false, onToggle, editing, onEdit } = props;
  const more = hasMore(task);
  if (editing) {
    return (
      <li data-gtask={task.id} className="flex items-start gap-2 rounded-md px-1 py-1 text-xs">
        <Box task={task} onComplete={onComplete} />
        <Editing {...props} />
      </li>
    );
  }
  return (
    <li data-gtask={task.id} className="flex items-start gap-2 rounded-md px-1 py-1 text-xs hover:bg-hover">
      <Box task={task} onComplete={onComplete} />
      <div className="min-w-0 flex-1">
        {more ? (
          <button
            type="button"
            aria-expanded={expanded}
            aria-label={t(expanded ? "gtasks.collapse" : "gtasks.expand", { title: task.title })}
            onClick={onToggle}
            className="block w-full text-left"
          >
            <span className={`block text-fg ${expanded ? "whitespace-pre-wrap break-words" : "truncate"}`}>{task.title}</span>
            {!expanded && task.notes.trim() && <span className="block truncate text-[11px] text-faint">{task.notes}</span>}
          </button>
        ) : (
          <span className="block truncate text-fg">{task.title}</span>
        )}
        {expanded && task.notes.trim() && (
          <p data-gtask-notes className="mt-0.5 whitespace-pre-wrap break-words text-[11px] text-muted">
            {task.notes}
          </p>
        )}
      </div>
      <Due task={task} today={today} />
      <EditButton task={task} onEdit={onEdit} />
    </li>
  );
}

/** The whole title and notes, always shown. */
export function GoogleTaskCard(props: Props) {
  const { task, today, onComplete, editing, onEdit } = props;
  if (editing) {
    return (
      <li data-gtask={task.id} className="col-span-full flex items-start gap-2 rounded-lg border border-accent bg-panel p-2 text-xs">
        <Box task={task} onComplete={onComplete} />
        <Editing {...props} />
      </li>
    );
  }
  return (
    <li data-gtask={task.id} className="flex min-w-0 flex-col gap-1 rounded-lg border border-edge bg-panel p-2 text-xs">
      <div className="flex items-start gap-2">
        <Box task={task} onComplete={onComplete} />
        <span className="min-w-0 flex-1 whitespace-pre-wrap break-words font-medium text-fg">{task.title}</span>
        <EditButton task={task} onEdit={onEdit} />
      </div>
      {task.notes.trim() && (
        <p data-gtask-notes className="whitespace-pre-wrap break-words text-[11px] text-muted">
          {task.notes}
        </p>
      )}
      {task.due && (
        <div>
          <Due task={task} today={today} />
        </div>
      )}
    </li>
  );
}
