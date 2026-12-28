import type { Task } from "../../lib/api";
import { DEFAULT_TASK_MIN, firstFreeSlot, hhmm, type PlanBlock } from "../tasks/dayPlan";

export type TrayPlan = { task: Task; time: string | null };

/** Each chip shows the slot one tap would book; a batch consumes its own booked blocks in order. */
export function planTray(tasks: Task[], blocks: PlanBlock[], nowMin: number): TrayPlan[] {
  let cursor = [...blocks];
  return tasks.map((task) => {
    const minutes = task.estimate_min ?? DEFAULT_TASK_MIN;
    const start = firstFreeSlot(cursor, minutes, nowMin);
    if (start === null) return { task, time: null };
    cursor = [...cursor, { id: `planned-${task.id}`, title: task.title, start, end: start + minutes, kind: "task", clash: false, lane: 0, lanes: 1 }];
    return { task, time: hhmm(start) };
  });
}
