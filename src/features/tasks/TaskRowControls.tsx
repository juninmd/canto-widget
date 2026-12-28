import { t } from "../../i18n";
import type { Priority, Task } from "../../lib/api";
import { CrossIcon, GripIcon } from "../../components/Icons";
import { FocusButton } from "./FocusControls";
import { TaskBadge } from "./TaskDetails";

type DragProps = {
  task: Task;
  onDragStart: () => void;
  onMove: (delta: -1 | 1) => void;
};

/** Left-edge grip: pointer drags reorder the row, arrow keys move it without a pointer. */
export function TaskRowDrag({ task, onDragStart, onMove }: DragProps) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        onDragStart();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          onMove(e.key === "ArrowUp" ? -1 : 1);
        }
      }}
      aria-label={t("tasks.dragLabel", { title: task.title })}
      title={t("tasks.dragHint")}
      className="canto-hit absolute left-0 top-2 grid size-6 cursor-grab touch-none place-items-center text-faint opacity-0 hover:text-fg focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
    >
      <GripIcon />
    </button>
  );
}

type ActionsProps = {
  task: Task;
  open: boolean;
  onToggleDetails: () => void;
  onPriority: (priority: Priority | null) => void;
  onDelete: () => void;
};

/** Floats over the right edge; the title reserves that strip (pr-20) so long text never runs under it. */
export function TaskRowActions({ task, open, onToggleDetails, onPriority, onDelete }: ActionsProps) {
  return (
    <span
      className={`canto-raised absolute right-1.5 top-1.5 flex items-center rounded-lg bg-raised p-0.5 shadow-[var(--shadow-raised)] focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 ${
        open ? "opacity-100" : "opacity-0"
      }`}
    >
      <FocusButton task={task} />
      <TaskBadge task={task} open={open} onToggle={onToggleDetails} onPriority={onPriority} />
      <button
        type="button"
        onClick={onDelete}
        className="canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint hover:bg-hover hover:text-danger active:bg-active"
        aria-label={t("tasks.delete", { title: task.title })}
      >
        <CrossIcon />
      </button>
    </span>
  );
}
