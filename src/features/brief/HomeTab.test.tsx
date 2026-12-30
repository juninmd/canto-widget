import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

let calls: [string, unknown][] = [];
let replies: Record<string, () => Promise<unknown>> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push([cmd, args]);
    return (replies[cmd] ?? (() => Promise.reject(new Error("not connected"))))();
  },
}));

const { default: HomeTab } = await import("./HomeTab");
const { clearBriefCache } = await import("./useBrief");

let copied: string[] = [];
beforeEach(() => {
  calls = [];
  copied = [];
  localStorage.clear();
  clearBriefCache();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (s: string) => (copied.push(s), Promise.resolve()) } });
  replies = {
    tasks_for_day: () => Promise.resolve([{ id: "a", title: "fechar o PR", done: true, day: "2026-12-14", created_at: 0, updated_at: 0 }]),
    forges_opened_since: () => Promise.resolve({ items: [], errors: [] }),
    gemini_docs: () => Promise.resolve([]),
    report_vault: () => Promise.resolve({ done: [{ title: "fechar o PR", day: "2026-12-14" }], done_total: 1, notes: [], notes_total: 0 }),
    report_agenda: () => Promise.resolve([]),
    forges_activity_between: () => Promise.resolve({ items: [], errors: [] }),
  };
});
afterEach(cleanup);

async function mount(privacy = false) {
  render(<HomeTab today="2026-12-14" agenda={[]} privacy={privacy} onError={() => {}} onTasksChanged={() => {}} />);
  for (let i = 0; i < 4; i++) await act(async () => {});
}
const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

test("home opens on today's brief and offers today, week and month", async () => {
  await mount();
  expect(screen.getByRole("region", { name: "Resumo do dia" })).toBeTruthy();
  expect(screen.getAllByRole("radio").map((r) => r.textContent)).toEqual(["hoje", "semana", "mês"]);
});

test("copiar resumo keeps the original plain text of the day", async () => {
  await mount();
  await act(async () => {
    fireEvent.click(screen.getByText("copiar resumo"));
  });
  await settle();
  expect(copied).toHaveLength(1);
  expect(copied[0]).toContain("fechar o PR");
  expect(screen.getByText("copiado!")).toBeTruthy();
});

test("the week shows the period brief and copies the same markdown the report makes", async () => {
  await mount();
  await act(async () => {
    fireEvent.click(screen.getByRole("radio", { name: "semana" }));
  });
  await settle();
  expect(calls.some(([c]) => c === "report_vault")).toBe(true);
  expect(screen.getByText("fechar o PR")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByText("copiar como markdown"));
  });
  await settle();
  expect(copied[0]).toContain("## ");
  expect(copied[0]).toContain("### Tarefas concluídas (1)");
});

test("month shows closed PRs/MRs instead of claiming the period is empty", async () => {
  const closed = {
    repo: "acme/api",
    number: 9,
    reference: "acme/api#9",
    title: "Tentativa descartada",
    url: "https://github.com/acme/api/pull/9",
    created_at: "",
    updated_at: "",
    comments: 0,
    is_pr: true,
    draft: false,
    author: "ana",
  };
  replies.report_vault = () => Promise.resolve({ done: [], done_total: 0, notes: [], notes_total: 0 });
  replies.forges_activity_between = () =>
    Promise.resolve({ items: [], merged: [], reviewed: [], closed: [closed], errors: [], totals: { opened: 0, merged: 0, reviewed: 0, closed: 1 } });
  await mount();
  await act(async () => {
    fireEvent.click(screen.getByRole("radio", { name: "mês" }));
  });
  await settle();
  expect(screen.getByText("Tentativa descartada")).toBeTruthy();
  expect(screen.queryByText("Nada registrado no período.")).toBeNull();
});

test("a copy the system refuses is reported, not swallowed", async () => {
  const errors: string[] = [];
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: () => Promise.reject(new Error("denied")) } });
  render(<HomeTab today="2026-12-14" agenda={[]} onError={(m) => errors.push(m)} onTasksChanged={() => {}} />);
  await settle();
  await act(async () => {
    fireEvent.click(screen.getByText("copiar resumo"));
  });
  await settle();
  expect(errors).toHaveLength(1);
});

test("privacy mode blurs the day and period titles while the counts stay sharp", async () => {
  await mount(true);
  expect(screen.getByText(/fechar o PR/).className).toContain("blur-sm");
  expect(screen.getByRole("radio", { name: "semana" })).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("radio", { name: "semana" }));
  });
  await settle();
  expect(screen.getByText("fechar o PR").className).toContain("blur-sm");
  expect(screen.getByText("1", { selector: "b" })).toBeTruthy();
});
