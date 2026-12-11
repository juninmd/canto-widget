import type { Priority } from "../../lib/api";
import CompactToggle from "../../components/CompactToggle";
import TaskMenu from "./TaskMenu";
import TaskPriorityFilter from "./TaskPriorityFilter";
import TaskProgress from "./TaskProgress";

type Props = {
  done: number;
  total: number;
  priorityFilter: Priority | "";
  onPriorityFilter: (p: Priority | "") => void;
  onSummary: () => void;
  onCarryOver: () => void;
  onClearDone: () => void;
  compact?: boolean;
  onCompact?: (on: boolean) => void;
};

export default function TaskListHeader({ done, total, priorityFilter, onPriorityFilter, onSummary, onCarryOver, onClearDone, compact = false, onCompact }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl border border-edge bg-gradient-to-r from-accent/12 via-panel/60 to-transparent px-2.5 py-1.5">
      <TaskProgress done={done} total={total} />
      <div className="ml-auto flex items-center gap-1">
        {onCompact && <CompactToggle on={compact} onChange={onCompact} />}
        <TaskPriorityFilter value={priorityFilter} onChange={onPriorityFilter} />
        <TaskMenu canClearDone={done > 0} onSummary={onSummary} onCarryOver={onCarryOver} onClearDone={onClearDone} />
      </div>
    </div>
  );
}
