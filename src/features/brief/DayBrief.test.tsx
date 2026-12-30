import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

let calls: [string, unknown][] = [];
let replies: Record<string, () => Promise<unknown>> = {};
const task = (id: string, extra = {}) => ({ id, title: `tarefa ${id}`, done: false, day: "2026-12-14", created_at: 0, updated_at: 0, ...extra });

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push([cmd, args]);
    return (replies[cmd] ?? (() => Promise.reject(new Error("not connected"))))();
  },
}));

const { default: DayBrief } = await import("./DayBrief");
const { clearBriefCache } = await import("./useBrief");

const at = (h: number, m = 0) => new Date(2026, 11, 14, h, m).toISOString();
const meeting = (id: string, h: number, extra = {}) => ({ id, title: `reunião ${id}`, start: at(h), end: at(h + 1), all_day: false, location: "", meet: "", link: "", ...extra });
const NOW = new Date(2026, 11, 14, 8, 32);

beforeEach(() => {
  calls = [];
  localStorage.clear();
  clearBriefCache();
  replies = { tasks_for_day: () => Promise.resolve([]) };
});
afterEach(cleanup);

async function mount(agenda: unknown[] = [], onError: (m: string) => void = () => {}, privacy = false) {
  render(<DayBrief day="2026-12-14" agenda={agenda as never} privacy={privacy} now={NOW} onError={onError} onChanged={() => {}} />);
  for (let i = 0; i < 4; i++) await act(async () => {});
}

test("a source that is not connected leaves its block out instead of showing zeros or errors", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a")]);
  await mount([meeting("m1", 10)]);
  expect(screen.getByText("Agenda")).toBeTruthy();
  expect(screen.getByText("Tarefas")).toBeTruthy();
  for (const gone of ["Caixa de entrada", "Código", "Clima", "Mercado"]) expect(screen.queryByText(gone) === null, gone).toBe(true);
  expect(screen.queryByRole("alert") === null).toBe(true);
});

test("the lead sentence counts meetings and their total time", async () => {
  await mount([meeting("m1", 10), meeting("m2", 14)]);
  expect(screen.getByText(/2 reuniões \(2h\)/)).toBeTruthy();
});

test("an empty day says so instead of leaving a blank screen", async () => {
  await mount([]);
  expect(screen.getByText("Dia livre: sem reuniões nem pendências.")).toBeTruthy();
  expect(screen.getByText("Nada com hora marcada hoje.")).toBeTruthy();
});

test("the agenda block shows the meeting under way and the next one, not the whole day, and the link joins", async () => {
  replies.open_link = () => Promise.resolve();
  await mount([meeting("m0", 8, { meet: "https://meet.example/now" }), meeting("m1", 10), meeting("m2", 14), meeting("m3", 16)]);
  expect(screen.getByText("reunião m0")).toBeTruthy();
  expect(screen.getByText("termina em 28 min")).toBeTruthy();
  expect(screen.getByText("reunião m1")).toBeTruthy();
  expect(screen.getByText("em 1h28")).toBeTruthy();
  expect(screen.queryByText("reunião m2") === null).toBe(true);
  expect(screen.getByText("mais 2 reuniões depois, na aba Agenda")).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Linha do tempo do dia" }) === null).toBe(true);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "entrar na reunião: reunião m0" }));
  });
  expect(calls.find(([c]) => c === "open_link")?.[1]).toEqual({ url: "https://meet.example/now" });
});

test("ticking a task saves it, and a refusal puts it back and tells the user", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a")]);
  const errors: string[] = [];
  await mount([], (m) => errors.push(m));
  const box = screen.getByLabelText("tarefa a") as HTMLInputElement;
  await act(async () => {
    fireEvent.click(box);
  });
  expect(errors.length).toBe(1);
  expect((screen.getByLabelText("tarefa a") as HTMLInputElement).checked).toBe(false);
  replies.task_toggle = () => Promise.resolve();
  await act(async () => {
    fireEvent.click(screen.getByLabelText("tarefa a"));
  });
  expect((screen.getByLabelText("tarefa a") as HTMLInputElement).checked).toBe(true);
});

test("yesterday's recap and the unread mail appear only when they have something to say", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a", { done: true, tracked_secs: 3600 })]);
  replies.gmail_summary = () => Promise.resolve({ unread: 3, important: [] });
  await mount();
  expect(screen.getByText("Ontem")).toBeTruthy();
  expect(screen.getByText("Caixa de entrada")).toBeTruthy();
});

test("open tasks alone are enough for the day not to be called free", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a"), task("b")]);
  await mount([]);
  expect(screen.getByText("2 tarefas abertas")).toBeTruthy();
  expect(screen.queryByText(/Dia livre/) === null).toBe(true);
});

const pr = {
  repo: "acme/atlas",
  number: 479,
  reference: "acme/atlas#479",
  title: "fix: backoff exponencial",
  url: "https://github.com/acme/atlas/pull/479",
  created_at: "",
  updated_at: "",
  comments: 0,
  is_pr: true,
  draft: false,
  author: "eu",
};
const header = (id: string) => document.getElementById(`fold-brief-${id}-header`)!;
const panel = (id: string) => document.getElementById(`fold-brief-${id}-panel`)!;
const stat = (name: RegExp) => within(screen.getByRole("group", { name: "Ir para o bloco" })).getByRole("button", { name }) as HTMLButtonElement;

test("clicking a folded block's stat opens it and leaves the other folds alone", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a"), task("b")]);
  replies.github_lists = () => Promise.resolve({ my_prs: { items: [pr], total: 1, fetched_at: 0 } });
  replies.github_prs_checks = () => Promise.resolve([{ repo: "acme/atlas", number: 479, status: "failure" }]);
  localStorage.setItem("canto.fold.brief", JSON.stringify(["tasks", "agenda", "code"]));
  await mount([meeting("m1", 10)]);
  expect(header("tasks").textContent).toContain("2");
  expect(stat(/tarefas/i).disabled).toBe(false);
  await act(async () => {
    fireEvent.click(stat(/tarefas/i));
  });
  expect(header("tasks").getAttribute("aria-expanded")).toBe("true");
  expect(panel("tasks").hasAttribute("inert")).toBe(false);
  expect(screen.getByText("tarefa a")).toBeTruthy();
  expect(header("agenda").getAttribute("aria-expanded")).toBe("false");
  expect(header("code").getAttribute("aria-expanded")).toBe("false");
  expect(panel("agenda").hasAttribute("inert")).toBe(true);
});

test("the meetings stat counts an unanswered invite and opens the Agenda block", async () => {
  const invite = { ...meeting("inv", 10), all_day: true, response: "needsAction" };
  localStorage.setItem("canto.fold.brief", JSON.stringify(["agenda"]));
  await mount([invite]);
  const meetings = stat(/reuniões/i);
  expect(meetings.disabled).toBe(false);
  expect(meetings.textContent).toContain("1");
  expect(header("agenda").textContent).toContain("1");
  await act(async () => {
    fireEvent.click(meetings);
  });
  expect(header("agenda").getAttribute("aria-expanded")).toBe("true");
  expect(panel("agenda").hasAttribute("inert")).toBe(false);
  expect(within(panel("agenda")).getByText("reunião inv")).toBeTruthy();
  expect(within(panel("agenda")).getByText("sem resposta")).toBeTruthy();
});

test("failing CI alone enables the code stat in danger tone and opens the Código block", async () => {
  replies.github_lists = () => Promise.resolve({ my_prs: { items: [pr], total: 1, fetched_at: 0 } });
  replies.github_prs_checks = () => Promise.resolve([{ repo: "acme/atlas", number: 479, status: "failure" }]);
  localStorage.setItem("canto.fold.brief", JSON.stringify(["code"]));
  await mount();
  const reviews = stat(/revisões/i);
  expect(reviews.disabled).toBe(false);
  expect(reviews.textContent).toContain("1");
  expect(reviews.querySelector("b")!.className).toContain("text-danger");
  expect(header("code").textContent).toContain("1");
  await act(async () => {
    fireEvent.click(reviews);
  });
  expect(header("code").getAttribute("aria-expanded")).toBe("true");
  expect(panel("code").hasAttribute("inert")).toBe(false);
  expect(within(panel("code")).getByText(/acme\/atlas#479/)).toBeTruthy();
});

test("privacy mode blurs private titles and places while keeping counts and times sharp", async () => {
  replies.tasks_for_day = () => Promise.resolve([task("a", { hora: "10:30" })]);
  replies.gmail_summary = () => Promise.resolve({ unread: 2, important: [{ id: "m1", from: "Marina Lopes", subject: "Contrato revisado", snippet: "", date: 0, link: "", unread: true, starred: true }] });
  replies.github_lists = () => Promise.resolve({ review_requested: { items: [pr], total: 1, fetched_at: 0 } });
  const invite = { ...meeting("inv", 15), all_day: true, response: "needsAction" };
  await mount(
    [
      meeting("m1", 10, { location: "Sala Orion", meet: "https://meet.example/x" }),
      invite,
    ],
    () => {},
    true,
  );
  expect(screen.getByText("reunião m1").className).toContain("blur-sm");
  expect(screen.getByText("Sala Orion").className).toContain("blur-sm");
  expect(screen.getByText("reunião inv").className).toContain("blur-sm");
  expect(screen.getByText("10:00 ·", { exact: false }).className).not.toContain("blur-sm");
  expect(screen.getByText("tarefa a").className).toContain("blur-sm");
  expect(screen.getByText("10:30").className).not.toContain("blur-sm");
  expect(screen.getByText(/Contrato revisado/).closest(".blur-sm")).toBeTruthy();
  expect(screen.getByText(/fix: backoff exponencial/).className).toContain("blur-sm");
  expect(screen.getByRole("button", { name: "entrar na reunião" })).toBeTruthy();
});
