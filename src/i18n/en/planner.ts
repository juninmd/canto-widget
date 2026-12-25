import type { planner as source } from "../pt-BR/planner";

export const planner: Record<keyof typeof source, string> = {
  "planner.tab": "Planner",
  "planner.subtitle": "Your tasks across the week and upcoming days",
  "planner.loading": "loading the week",
  "planner.prevWeek": "previous week",
  "planner.nextWeek": "next week",
  "planner.today": "today",
  "planner.dayAria": "{date}: {total} tasks, {open} pending, {events} events",
  "planner.emptyDay": "No tasks on this day",
  "planner.emptyDayHint": "Type above to add straight to the selected day.",
  "planner.copy": "copy summary",
  "planner.copied": "copied!",
  "planner.moveTo": "move to",
  "planner.moveTask": "move {title} to another day",
  "planner.events": "events on this day",
  "planner.until": "until {time}",
  "planner.tasksHeading": "tasks for {date}",
  "planner.pending": "{n} pending",
  "search.groupPlanner": "tasks on other days",
};
