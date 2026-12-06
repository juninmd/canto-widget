import { afterEach, expect, spyOn, test } from "bun:test";
import { act } from "react";
import { cleanup, renderHook } from "@testing-library/react";
import { api, type Task } from "../../lib/api";
import { useDayTasks } from "./useDayTasks";

const task = (id: string, day: string): Task => ({
  id, title: id, done: false, day, created_at: 1, updated_at: 1, subtasks: [],
} as unknown as Task);

afterEach(cleanup);

test("a failed load for the next day clears the previous day's tasks instead of showing them under an error", async () => {
  const spy = spyOn(api, "tasksForDay").mockImplementation((day: string) =>
    day === "2026-09-09" ? Promise.resolve([task("a1", day)]) : Promise.reject("boom"),
  );
  try {
    const { result, rerender } = renderHook(({ day }) => useDayTasks(day, true, 0, 0), {
      initialProps: { day: "2026-09-09" },
    });
    await act(async () => {});
    expect(result.current.tasks.map((t) => t.id)).toEqual(["a1"]);

    rerender({ day: "2026-09-10" });
    await act(async () => {});
    expect(result.current.tasks).toEqual([]);
    expect(result.current.error).toBe("boom");
  } finally {
    spy.mockRestore();
  }
});
