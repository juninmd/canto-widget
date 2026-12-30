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

function Host({ day = "2026-12-14", active = true }: { day?: string; active?: boolean }) {
  const { data, ready, reload } = useBrief(day, active);
  return (
    <div>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="tasks">{data.tasks.map((t) => t.title).join(",")}</span>
      <span data-testid="github">{data.forges.github ? data.forges.github.my_prs.items.length : "none"}</span>
      <span data-testid="signals">{data.forges.githubSignals.ci ? JSON.stringify(data.forges.githubSignals.ci) : "none"}</span>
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

test("inactive reads nothing and never exposes a cached brief", async () => {
  const first = render(<Host />);
  await settle();
  expect(calls.length).toBeGreaterThan(0);
  first.unmount();

  calls.length = 0;
  render(<Host active={false} />);
  await settle();
  expect(calls).toEqual([]);
  expect(screen.getByTestId("tasks").textContent).toBe("");
  expect(screen.getByTestId("ready").textContent).toBe("false");
});

test("the brief keeps both forge lists and the GitHub check signals for the tab badges", async () => {
  const pr = { id: "p", repo: "acme/atlas", number: 7, reference: "acme/atlas#7", title: "fix", url: "https://github.com/acme/atlas/pull/7", created_at: "", updated_at: "", comments: 0, is_pr: true, draft: false, author: "eu" };
  replies.github_lists = () => Promise.resolve({ my_prs: { total: 1, items: [pr] } });
  replies.github_prs_checks = () => Promise.resolve([{ repo: "acme/atlas", number: 7, status: "failure", conflict: true, changes_requested: true, additions: 2, deletions: 0, approvals: 0 }]);
  render(<Host />);
  await settle();
  expect(screen.getByTestId("github").textContent).toBe("1");
  expect(screen.getByTestId("signals").textContent).toContain('"acme/atlas#7":"failure"');
});
