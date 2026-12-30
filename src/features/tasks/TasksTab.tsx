import { t } from "../../i18n";
import { useEffect, useRef, useState } from "react";
import { api, errText, type AgendaItem, type Priority, type Task } from "../../lib/api";
import SummaryPanel from "./SummaryPanel";
import GoogleTasksSection from "../google/GoogleTasksSection";
import TaskRow from "./TaskRow";
import TaskNow from "./TaskNow";
import { pickNow } from "./nowTask";
import { useRunningId } from "./useFocus";
import TaskListHeader from "./TaskListHeader";
import { useUndo } from "../../lib/useUndo";
import { useLatestRequest } from "../../lib/useLatestRequest";
import { useNewIds, useExit } from "../../lib/motion";
import { mergeOrder, useReorder } from "./useReorder";
import { focusStore } from "./focus";
import EmptyState from "../../components/EmptyState";
import Skeleton from "../../components/Skeleton";
import TaskAddForm from "./TaskAddForm";
import { useTaskBulk } from "./useTaskBulk";
import { canDefer, useTaskDefer } from "./useTaskDefer";
import { refocusAfterDelete } from "./refocus";
import { keepIfSame } from "../../lib/sameData";
import { ChecklistIcon } from "../../components/Icons";
import TaskDoneHeader from "./TaskDoneHeader";
import SearchField from "../../components/SearchField";
import ResultsMeta from "../../components/ResultsMeta";
import { fold } from "../../lib/fold";
import { taskSearchMatches } from "./taskSearchMatch";
import { useTaskJump } from "./useTaskJump";
import { useCompact } from "../../lib/useCompact";
import FoldBlock from "../../components/FoldBlock";

type Props = {
  today: string; version?: number; agenda?: AgendaItem[];
  googleTasks?: boolean;
  onError: (m: string) => void;
  /** Seeds the search field once, e.g. arriving from the global search overlay. */
  initialQuery?: string;
  /** Changes on each new jump, so an already-open tab picks up `initialQuery` again. */
  querySeq?: number; initialItem?: string;
};

export default function TasksTab({ today, version, agenda = [], googleTasks = true, onError, initialQuery, querySeq, initialItem }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [compact, setCompact] = useCompact("tasks");
  const [editing, setEditing] = useState<{ id: string; title: string } | null>(null);
  // Ending the edit unmounts the still-focused input, and the webview fires a
  // blur on it with the previous render's closure. Without this guard, Esc would save
  // the discarded text and Enter would write to the vault twice.
  const editEnded = useRef(false);

  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [checking, setChecking] = useState("");
  const { leaving, leave } = useExit();
  const { bump, isLatest } = useLatestRequest();
  const listRef = useRef<HTMLUListElement>(null);
  const [details, setDetails] = useState("");
  const [summary, setSummary] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState<Priority | "">("");
  const [query, setQuery] = useState(initialQuery ?? "");
  // Finished tasks fold away by default: they are history, and the count in the header says how many there are.
  const [doneOpen, setDoneOpen] = useState(false);
  useTaskJump({ query: initialQuery, seq: querySeq, item: initialItem, ready: loadedFor === today, tasks, setQuery, setDetails, setDoneOpen });

  async function reload() {
    const id = bump();
    try {
      const list = await api.tasksForDay(today);
      if (!isLatest(id)) return;
      // Most reloads (tab switch, another window saving) bring back the same day: keep the old
      // array so React skips re-rendering every row and the badge effect does not fire again.
      setTasks((prev) => keepIfSame(prev, list));
      setLoadedFor(today);
    } catch (e) {
      onError(errText(e));
    }
  }

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today, version]);

  // Only this tab knows "today" correctly; the tray badge just reflects whatever it last pushed.
  useEffect(() => {
    if (loadedFor !== today) return;
    const open = tasks.filter((task) => !task.done), first = open[0];
    void api.badgeSetTasks(open.length, first ? { id: first.id, title: first.title } : null).catch(() => {});
  }, [tasks, loadedFor, today]);

  const undoable = useUndo(onError, reload);
  const isNew = useNewIds(tasks.map((task) => task.id), loadedFor);

  async function run(fn: () => Promise<unknown>): Promise<boolean> {
    try {
      await fn();
      await reload();
      return true;
    } catch (e) {
      onError(errText(e));
      // Optimistic edits (a reorder) are not rolled back locally; the day as stored is the truth.
      await reload();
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

  const runningId = useRunningId();
  const now = pickNow(tasks, runningId);
  const doneIds = tasks.filter((task) => task.done).map((task) => task.id); const done = doneIds.length;
  const bulk = useTaskBulk(today, doneIds, reload, onError);
  const defer = useTaskDefer(today, reload, onError);
  const needle = fold(query.trim());
  const matchesQuery = (task: Task) => !needle || taskSearchMatches(task, query).length > 0;
  const visible = tasks.filter((task) => (!priorityFilter || task.priority === priorityFilter) && matchesQuery(task));
  const filtering = priorityFilter !== "" || needle !== "";
  const openRows = visible.filter((task) => !task.done), doneRows = visible.filter((task) => task.done);
  const shown = doneOpen ? [...openRows, ...doneRows] : openRows;

  // A filtered view reorders its own rows; hidden tasks keep their slots in the day's order.
  const reorder = useReorder(
    shown.map((task) => task.id),
    (visibleIds) => {
      const ids = mergeOrder(
        tasks.map((task) => task.id),
        visibleIds,
      );
      const byId = new Map(tasks.map((task) => [task.id, task]));
      setTasks(ids.flatMap((id) => byId.get(id) ?? []));
      void run(() => api.tasksReorder(today, ids));
    },
  );

  if (summary) return <SummaryPanel today={today} tasks={tasks} agenda={agenda} onClose={() => setSummary(false)} onError={onError} />;

  const renderRow = (task: Task) => (
    <TaskRow
      key={task.id} matchQuery={needle ? query.trim() : ""}
      task={task}
      isNew={isNew(task.id)}
      isLeaving={leaving.has(task.id)}
      checking={checking === task.id}
      editing={editing}
      detailsOpen={details === task.id}
      draggable
      compact={compact}
      dragging={reorder.dragging === task.id}
      dropTarget={reorder.dragging !== null && reorder.over === task.id && reorder.dragging !== task.id}
      onDragStart={() => reorder.start(task.id)}
      onDragHover={() => reorder.hover(task.id)}
      onMove={(delta) => reorder.step(task.id, delta)}
      onToggleDone={() => {
        setChecking(task.id);
        // The row folds into the collapsed "Concluídas" group, so focus would otherwise fall to <body>.
        const neighbor = !task.done && !doneOpen ? (shown[shown.indexOf(task) + 1] ?? shown[shown.indexOf(task) - 1]) : undefined;
        void run(async () => {
          if (!task.done && focusStore.get()?.id === task.id) await focusStore.stop();
          return api.taskToggle(task.id);
        }).then(() => {
          if (!task.done && !doneOpen) setTimeout(() => refocusAfterDelete(listRef.current, neighbor?.id), 0);
        });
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
        const neighbor = shown[shown.indexOf(task) + 1] ?? shown[shown.indexOf(task) - 1];
        void leave(task.id, () => run(async () => undoable(await api.itemDelete(task.id), t("tasks.deleted", { title: task.title })))).then(
          () => setTimeout(() => refocusAfterDelete(listRef.current, neighbor?.id), 0),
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
      onSubtasksChange={reload}
      onMoveDay={(day) => void defer.move(task, day)}
      onError={onError}
    />
  );

  return (
    <div className="flex h-full flex-col gap-2 overflow-y-auto">
      <TaskAddForm today={today} reload={reload} onError={onError} />

      {tasks.length > 0 && (
        <SearchField value={query} onChange={setQuery} label={t("tasks.find.label")} placeholder={t("tasks.find.placeholder")} />
      )}

      {now && !filtering && (
        <FoldBlock tab="tasks" id="now" title={t("fold.tasks.now")} summary={now.title}>
          <TaskNow task={now} titled />
        </FoldBlock>
      )}

      <TaskListHeader
        done={done}
        total={tasks.length}
        priorityFilter={priorityFilter}
        onPriorityFilter={setPriorityFilter}
        canDeferOpen={tasks.some(canDefer)}
        onSummary={() => setSummary(true)}
        onCarryOver={() => void bulk.carryOver()}
        onDeferOpen={() => void defer.deferOpen(tasks)}
        onClearDone={() => void bulk.clearDone()}
        compact={compact}
        onCompact={setCompact}
      />

      <ResultsMeta
        shown={visible.length}
        total={tasks.length}
        filtering={filtering}
        onClear={() => {
          setQuery("");
          setPriorityFilter("");
        }}
      />

      <ul ref={listRef} className={`min-h-[6.5rem] flex-1 overflow-y-auto pr-1 ${reorder.dragging ? "cursor-grabbing select-none" : ""}`}>
        {openRows.length > 0 && (
          <li aria-hidden="true" className="px-1 pb-0.5 pt-1.5 text-[11px] uppercase tracking-wider text-faint">
            {t("tasks.group.open", { n: openRows.length })}
          </li>
        )}
        {openRows.map(renderRow)}
        {doneRows.length > 0 && <TaskDoneHeader n={doneRows.length} allDone={openRows.length === 0 && query === ""} open={doneOpen} onToggle={() => setDoneOpen(!doneOpen)} />}
        {doneOpen && doneRows.map(renderRow)}
        {tasks.length === 0 && loadedFor !== today && (
          <li>
            <Skeleton label={t("tasks.loading")} />
          </li>
        )}
        {tasks.length === 0 && loadedFor === today && (
          <EmptyState icon={<ChecklistIcon />} title={t("tasks.empty")} description={t("tasks.emptyHint")} />
        )}
        {tasks.length > 0 && visible.length === 0 && (
          <EmptyState icon={<ChecklistIcon />} title={needle ? t("browse.noResultsFor", { query: query.trim() }) : t("tasks.emptyPriority")} />
        )}
      </ul>
      {googleTasks && <GoogleTasksSection today={today} onError={onError} />}
    </div>
  );
}
