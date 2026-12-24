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
  canDeferOpen?: boolean;
  onSummary: () => void;
  onCarryOver: () => void;
  onDeferOpen?: () => void;
  onClearDone: () => void;
  compact?: boolean;
  onCompact?: (on: boolean) => void;
};

export default function TaskListHeader({ done, total, priorityFilter, onPriorityFilter, canDeferOpen = false, onSummary, onCarryOver, onDeferOpen, onClearDone, compact = false, onCompact }: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <TaskProgress done={done} total={total} />
      <div className="ml-auto flex items-center gap-1">
        {onCompact && <CompactToggle on={compact} onChange={onCompact} />}
        <TaskPriorityFilter value={priorityFilter} onChange={onPriorityFilter} />
        <TaskMenu
          canClearDone={done > 0}
          canDeferOpen={canDeferOpen && !!onDeferOpen}
          onSummary={onSummary}
          onCarryOver={onCarryOver}
          onDeferOpen={() => onDeferOpen?.()}
          onClearDone={onClearDone}
        />
      </div>
    </div>
  );
}
