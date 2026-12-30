import type { Task } from "../../lib/api";
import { useQuerySeed } from "../../lib/useQuerySeed";
import { useJumpTarget } from "../../lib/useJumpTarget";

type Args = {
  query?: string;
  seq?: number;
  item?: string;
  ready: boolean;
  tasks: Task[];
  setQuery: (q: string) => void;
  setDetails: (id: string) => void;
  setDoneOpen: (open: boolean) => void;
};

/** Seeds the search field on a group jump and opens the exact task's details on a row jump. */
export function useTaskJump({ query, seq, item, ready, tasks, setQuery, setDetails, setDoneOpen }: Args) {
  useQuerySeed(query, seq, setQuery);
  useJumpTarget(item, seq, ready, (id) => {
    setQuery("");
    setDetails(id);
    if (tasks.some((task) => task.id === id && task.done)) setDoneOpen(true);
  });
}
