import type { Task } from "../../lib/api";
import { fold, foldIncludes } from "../../lib/fold";

export const MAX_MATCH_HINTS = 2;

export type MatchPart =
  | { kind: "title"; text: string }
  | { kind: "subtask"; text: string; done: boolean }
  | { kind: "context"; text: string };

/** Every place `query` explains a task row: title first, then matching subtasks, then context.
 *  Uses the same folded substring test as the filter so a hint can never appear on a row the filter hid. */
export function taskSearchMatches(task: Task, query: string): MatchPart[] {
  const needle = fold(query.trim());
  if (!needle) return [];
  const parts: MatchPart[] = [];
  if (foldIncludes(task.title, needle)) parts.push({ kind: "title", text: task.title });
  const hints: MatchPart[] = (task.subtasks ?? [])
    .filter((s) => foldIncludes(s.title, needle))
    .map((s) => ({ kind: "subtask", text: s.title, done: s.done }));
  if (task.context && foldIncludes(task.context.name, needle)) hints.push({ kind: "context", text: task.context.name });
  return [...parts, ...hints.slice(0, MAX_MATCH_HINTS)];
}
