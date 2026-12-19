import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: string[] = [];
let replies: Record<string, () => Promise<unknown>> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    return (replies[cmd] ?? (() => Promise.reject(new Error("not connected"))))();
  },
}));

const { useBrief, clearBriefCache } = await import("./useBrief");
const { setWindowShown } = await import("../../lib/windowShown");

function Host({ day = "2026-12-14" }: { day?: string }) {
  const { data, ready, reload } = useBrief(day);
  return (
    <div>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="tasks">{data.tasks.map((t) => t.title).join(",")}</span>
      <button type="button" onClick={reload}>
        recarregar
      </button>
    </div>
  );
}

const today = { id: "a", title: "fechar o PR", done: false, day: "2026-12-14", created_at: 0, updated_at: 0 };

async function settle() {
  for (let i = 0; i < 5; i++) await act(async () => {});
}

beforeEach(() => {
  calls.length = 0;
  clearBriefCache();
  setWindowShown(true);
  replies = {
    tasks_for_day: () => Promise.resolve([today]),
    weather_get: () => Promise.resolve(null),
    gmail_summary: () => Promise.resolve({ unread: 0, important: [] }),
    market_get: () => Promise.resolve({ quotes: [], fetched_at: 0, error: null }),
    mentions_unread: () => Promise.resolve(0),
  };
});
afterEach(cleanup);

test("a hidden window does not fire any brief source until it becomes visible", async () => {
  setWindowShown(false);
  render(<Host />);
  await settle();
  expect(calls).toEqual([]);

  await act(async () => {
    setWindowShown(true);
  });
  await settle();
  expect(calls).toContain("tasks_for_day");
  expect(calls).toContain("weather_get");
  expect(screen.getByTestId("tasks").textContent).toBe("fechar o PR");
  expect(screen.getByTestId("ready").textContent).toBe("true");
});

test("remounting within the cache window reuses the brief, and manual reload fetches again", async () => {
  const first = render(<Host />);
  await settle();
  const filled = calls.length;
  expect(filled).toBeGreaterThan(0);
  first.unmount();

  render(<Host />);
  await settle();
  expect(calls.length).toBe(filled);
  expect(screen.getByTestId("tasks").textContent).toBe("fechar o PR");

  fireEvent.click(screen.getByRole("button", { name: "recarregar" }));
  await settle();
  expect(calls.length).toBeGreaterThan(filled);
  expect(calls.filter((c) => c === "tasks_for_day")).toHaveLength(4);
});
