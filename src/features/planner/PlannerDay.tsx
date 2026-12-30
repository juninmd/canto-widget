import { useRef, useState } from "react";
import { t } from "../../i18n";
import { api, errText, type AgendaItem, type Task } from "../../lib/api";
import EmptyState from "../../components/EmptyState";
import { ChecklistIcon } from "../../components/Icons";
import { useExit, useNewIds } from "../../lib/motion";
import { useUndo } from "../../lib/useUndo";
import { useReorder } from "../tasks/useReorder";
import { focusStore } from "../tasks/focus";
import TaskRow from "../tasks/TaskRow";
import { useJumpTarget } from "../../lib/useJumpTarget";
import { hour } from "../agenda/agenda";
import { eventTimeOn } from "./plannerView";

type Props = {
  day: string;
  tasks: Task[];
  events: AgendaItem[];
  onError: (message: string) => void;
  onReload: () => Promise<void>;
  onReorder: (ids: string[]) => void;
  initialItem?: string; querySeq?: number;
};

/** The selected day: its agenda events and the reorderable task rows, reusing TaskRow. */
export default function PlannerDay({ day, tasks, events, onError, onReload, onReorder, initialItem, querySeq }: Props) {
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  const [details, setDetails] = useState("");
  const [checking, setChecking] = useState("");
  useJumpTarget(initialItem, querySeq, !!initialItem && tasks.some((t) => t.id === initialItem), setDetails);
  const editEnded = useRef(false);
  const { leaving, leave } = useExit();
  const undoable = useUndo(onError, onReload);
  const isNew = useNewIds(
    tasks.map((task) => task.id),
    day,
  );

  async function run(fn: () => Promise<unknown>): Promise<boolean> {
    try {
      await fn();
      await onReload();
      return true;
    } catch (e) {
      onError(errText(e));
      await onReload();
      return false;
    }
  }

  async function rename() {
    if (editEnded.current || !editing) return;
    editEnded.current = true;
    const target = editing;
    setEditing(null);
    if (!target.title.trim()) return onError(t("tasks.renameEmpty"));
    if (target.title === tasks.find((task) => task.id === target.id)?.title) return;
    await run(() => api.taskRename(target.id, target.title));
  }

  const reorder = useReorder(
    tasks.map((task) => task.id),
    (ids) => onReorder(ids),
  );

  const rows = tasks.map((task) => (
    <TaskRow
      key={task.id}
      task={task}
      isNew={isNew(task.id)}
      isLeaving={leaving.has(task.id)}
      checking={checking === task.id}
      editing={editing}
      detailsOpen={details === task.id}
      draggable
      dragging={reorder.dragging === task.id}
      dropTarget={reorder.dragging !== null && reorder.over === task.id && reorder.dragging !== task.id}
      onDragStart={() => reorder.start(task.id)}
      onDragHover={() => reorder.hover(task.id)}
      onMove={(delta) => reorder.step(task.id, delta)}
      onToggleDone={() => {
        setChecking(task.id);
        if (focusStore.get()?.id === task.id && !task.done) void focusStore.stop();
        void run(() => api.taskToggle(task.id));
      }}
      onCheckAnimationEnd={() => setChecking("")}
      onStartEdit={() => {
        editEnded.current = false;
        setEditing({ id: task.id, title: task.title });
      }}
      onEditChange={(value) => setEditing({ id: task.id, title: value })}
      onEditCommit={() => void rename()}
      onEditCancel={() => {
        editEnded.current = true;
        setEditing(null);
      }}
      onDelete={() => {
        if (focusStore.get()?.id === task.id) focusStore.discard();
        void leave(task.id, () =>
          run(async () => {
            const key = await api.itemDelete(task.id);
            if (key) undoable(key, t("tasks.deleted", { title: task.title }));
          }),
        );
      }}
      onToggleDetails={() => setDetails(details === task.id ? "" : task.id)}
      onSchedule={(time, repeat) => void run(() => api.taskSetSchedule(task.id, time, repeat))}
      onExtendedRepeat={(repeat) => void run(() => api.taskSetExtendedRepeat(task.id, repeat))}
      onLinkPr={(url) => void run(() => api.taskLinkPr(task.id, url))}
      onPriority={(priority) => void run(() => api.taskSetPriority(task.id, priority))}
      onEstimate={(minutes) => {
        focusStore.setEstimate(task.id, minutes);
        void run(() => api.taskSetEstimate(task.id, minutes));
      }}
      onContext={(context) => run(() => api.taskSetContext(task.id, context))}
      onSubtasksChange={() => void onReload()}
      onMoveDay={(next) => {
        if (next && next !== task.day) void run(() => api.taskMoveDay(task.id, next));
      }}
      onError={onError}
    />
  ));

  return (
    <div className="flex min-h-0 flex-col gap-2">
      {events.length > 0 && (
        <ul
          aria-label={t("planner.events")}
          className="flex flex-col gap-1 rounded-xl border border-edge bg-ink/40 p-2"
        >
          {events.map((event) => (
            <li key={event.id} className="flex items-baseline gap-2 text-[11.5px]">
              <span className="shrink-0 tabular-nums text-faint">{eventTimeOn(event, day) ?? hour(event)}</span>
              <span className="min-w-0 flex-1 truncate text-fg">{event.title}</span>
            </li>
          ))}
        </ul>
      )}
      <ul aria-label={t("planner.tasksHeading", { date: day })} className={reorder.dragging ? "cursor-grabbing select-none" : ""}>
        {rows}
        {tasks.length === 0 && (
          <EmptyState icon={<ChecklistIcon />} title={t("planner.emptyDay")} description={t("planner.emptyDayHint")} />
        )}
      </ul>
    </div>
  );
}
