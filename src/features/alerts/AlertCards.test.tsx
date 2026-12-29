import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";

const calls: string[] = [];
const args: Record<string, unknown>[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, a?: Record<string, unknown>) => {
    calls.push(cmd);
    args.push(a ?? {});
    if (cmd === "github_pr_meta")
      return Promise.resolve({ title: "t", state: "open", draft: false, conflict: false, author: "a", author_avatar: "", created_at: "", body: "## Contexto\n\nO **mesmo** PR gera vários alertas.", labels: [], assignees: [], milestone: "", merge_methods: ["merge", "squash"], reactions: [] });
    if (cmd === "github_pr_detail")
      return Promise.resolve({ body: "", head_branch: "feat/group-alerts", base_branch: "main", changed_files: 23, reviewers: [], jobs: [{ name: "lint", state: "failure", url: "", stage: "", seconds: 38, label: "" }, { name: "build", state: "success", url: "", stage: "", seconds: 62, label: "" }] });
    return Promise.resolve(null);
  },
}));
mock.module("./sound", () => ({ playAlert: () => {} }));

const { default: Alert } = await import("./Alert");

const base = { end: "", all_day: false, location: "", meet: "", start: "" };
const pr = (_id: string, n: number, tag: string, extra: Partial<AgendaItem> = {}): AgendaItem => ({
  ...base,
  id: `pr:${tag}:acme/atlas#${n}`,
  title: `Título ${n}`,
  link: `https://github.com/acme/atlas/pull/${n}`,
  tag,
  ...extra,
});
const meeting: AgendaItem = { ...base, id: "e1", title: "Daily", link: "", start: new Date(Date.now() + 3 * 60_000).toISOString(), meet: "https://meet.google.com/x" };

async function show(events: AgendaItem[]) {
  await act(async () => {
    render(<Alert events={events} onDismiss={() => {}} />);
  });
}
const display = (patch: object) => localStorage.setItem("canto.alerts.display", JSON.stringify(patch));

beforeEach(() => {
  calls.length = 0;
  args.length = 0;
  localStorage.clear();
});
afterEach(cleanup);

test("the events of one PR share one card with a timeline, and dismissing it closes every event", async () => {
  await show([pr("1", 5, "ci"), pr("2", 5, "changes"), pr("3", 9, "assigned")]);
  expect(document.querySelectorAll("button[data-id]").length).toBe(2);
  expect(document.querySelectorAll("[data-timeline] li").length).toBe(2);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "dispensar PR" }));
  });
  expect(calls.filter((c) => c === "alert_close").length).toBe(2);
});

test("a later green CI strikes the red one out of the timeline", async () => {
  await show([pr("1", 5, "ci"), pr("2", 5, "ci-pass")]);
  expect(document.querySelector('[data-timeline] li[data-settled]')?.textContent).toContain("CI falhou");
});

test("a CI failure that arrives after a green CI is not struck out by it", async () => {
  await show([pr("1", 5, "ci-pass"), pr("2", 5, "ci")]);
  expect(document.querySelectorAll("[data-timeline] li[data-settled]").length).toBe(0);
  expect(document.querySelector("[data-timeline] li")?.textContent).toContain("CI falhou");
});

test("tabs are grouped by origin and a chip folds its group; GitHub never shares a group with the calendar", async () => {
  await show([pr("1", 5, "ci"), pr("2", 6, "assigned"), meeting]);
  const github = document.querySelector('[data-group="github"]')!;
  const calendar = document.querySelector('[data-group="calendar"]')!;
  expect(github.querySelectorAll("button[data-id]").length).toBe(2);
  expect(calendar.querySelectorAll("button[data-id]").length).toBe(1);
  await act(async () => {
    fireEvent.click(github.querySelector("button[aria-expanded]")!);
  });
  expect(document.querySelector('[data-group="github"]')!.querySelectorAll("button[data-id]").length).toBe(0);
  expect(document.querySelector('[data-group="github"] button[aria-expanded]')!.getAttribute("aria-expanded")).toBe("false");
});

test("the PR's own description is rendered as markdown, with its branch and failed checks", async () => {
  await show([pr("1", 5, "ci")]);
  await act(async () => {});
  expect(document.querySelector("[data-desc-box] strong")?.textContent).toBe("mesmo");
  expect(document.querySelector("[data-pr-meta]")?.textContent).toContain("feat/group-alerts");
  const checks = document.querySelector("[data-checks]")!;
  expect([...checks.querySelectorAll("[data-check]")].map((c) => c.getAttribute("data-check"))).toEqual(["failure", "success"]);
  expect(checks.textContent, "the chips say it; a count above them would repeat it").not.toContain("falharam");
  const toggle = screen.getByRole("button", { name: "Ampliar para ler" });
  await act(async () => {
    fireEvent.click(toggle);
  });
  expect(screen.getByRole("button", { pressed: true }).getAttribute("aria-pressed")).toBe("true");
});

test("the origin's logo sits behind the card", async () => {
  await show([pr("1", 5, "ci")]);
  expect(document.querySelector('[data-watermark="github"]')).toBeTruthy();
  cleanup();
  await show([meeting]);
  expect(document.querySelector('[data-watermark="calendar"]')).toBeTruthy();
});

test("merging from the quick actions asks first, then squashes", async () => {
  await show([pr("1", 5, "ready")]);
  await act(async () => {});
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "ações rápidas" }));
  });
  const merge = () => screen.getByRole("button", { name: /mergear|confirmar: mergear/ });
  await act(async () => {
    fireEvent.click(merge());
  });
  expect(calls).not.toContain("github_pr_act");
  expect(merge().textContent).toBe("confirmar: mergear");
  await act(async () => {
    fireEvent.click(merge());
  });
  const at = calls.indexOf("github_pr_act");
  expect(args[at]).toMatchObject({ repo: "acme/atlas", number: 5, action: { kind: "merge", method: "squash" } });
});

test("approving sends the review and closes the card as done", async () => {
  await show([pr("1", 5, "assigned")]);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "ações rápidas" }));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "aprovar" }));
  });
  expect(args[calls.indexOf("github_pr_review")]).toMatchObject({ action: "approve" });
  expect(args[calls.indexOf("alert_close")]).toMatchObject({ outcome: "done" });
});

test("a comment needs words and goes out as a PR comment", async () => {
  await show([pr("1", 5, "assigned")]);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "ações rápidas" }));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "comentar" }));
  });
  const send = screen.getByRole("button", { name: "enviar" }) as HTMLButtonElement;
  expect(send.disabled).toBe(true);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "LGTM" }));
  });
  await act(async () => {
    fireEvent.click(send);
  });
  expect(args[calls.indexOf("github_pr_review")]).toMatchObject({ action: "comment", body: "LGTM" });
});

test("the stack keeps three cards on screen, queues the rest and sends news to the tray", async () => {
  display({ mode: "stack" });
  await show([1, 2, 3, 4].map((n) => pr("x", n, "ci")).concat(pr("y", 9, "approved")));
  expect(document.querySelectorAll("[data-mini]").length).toBe(3);
  expect(screen.getByText("+1 na fila")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /1 na bandeja/ }));
  });
  expect(document.querySelector("[data-tray]")?.textContent).toContain("atlas#9");
});

test("in the stack a settled alert leaves on its own and says what was removed", async () => {
  display({ mode: "stack" });
  await show([pr("1", 5, "ci"), pr("2", 5, "merged")]);
  expect(screen.getByRole("status").textContent).toContain("alerta resolvido removido");
  const closed = args.filter((_, i) => calls[i] === "alert_close");
  expect(closed).toHaveLength(1);
  expect(closed[0]).toMatchObject({ id: "pr:ci:acme/atlas#5", outcome: "done" });
});

test("auto close takes a card away once its time is up", async () => {
  display({ mode: "card", autoClose: true, seconds: 5 });
  const real = Date.now;
  let skew = 0;
  Date.now = () => real() + skew;
  try {
    await show([pr("1", 5, "ci")]);
    expect(document.querySelector("[data-autoclose]")).toBeTruthy();
    const at = calls.lastIndexOf("alert_auto_close_sync");
    expect(args[at]).toEqual({
      enabled: true,
      seconds: 5,
      paused: false,
      cards: [{ id: "github:acme/atlas#5", events: ["pr:ci:acme/atlas#5"] }],
    });
    skew = 6_000;
    await act(async () => {
      await new Promise((r) => setTimeout(r, 450));
    });
    expect(calls).toContain("alert_close");
  } finally {
    Date.now = real;
  }
});

test("without the option nothing closes by itself and Rust is told auto close is off", async () => {
  await show([pr("1", 5, "ci")]);
  expect(document.querySelector("[data-autoclose]")).toBeNull();
  const at = calls.lastIndexOf("alert_auto_close_sync");
  expect(args[at]).toMatchObject({ enabled: false, seconds: 15, paused: false });
});

test("hovering the alert pauses the Rust timer as well", async () => {
  display({ mode: "card", autoClose: true, seconds: 5 });
  await show([pr("1", 5, "ci")]);
  const dialog = screen.getByRole("alertdialog");
  await act(async () => {
    fireEvent.pointerEnter(dialog);
  });
  const at = calls.lastIndexOf("alert_auto_close_sync");
  expect(args[at]).toMatchObject({ enabled: true, seconds: 5, paused: true });
  await act(async () => {
    fireEvent.pointerLeave(dialog);
  });
  expect(args[calls.lastIndexOf("alert_auto_close_sync")]).toMatchObject({ paused: false });
});

test("a grouped PR card hands every event id to Rust", async () => {
  display({ mode: "card", autoClose: true, seconds: 30 });
  await show([pr("1", 5, "ci"), pr("2", 5, "approved")]);
  const at = calls.lastIndexOf("alert_auto_close_sync");
  expect(args[at]).toMatchObject({
    enabled: true,
    seconds: 30,
    cards: [{ id: "github:acme/atlas#5", events: ["pr:approved:acme/atlas#5", "pr:ci:acme/atlas#5"] }],
  });
});

test("pointing at the quick actions opens the panel and leaving closes it, unless a click pinned it", async () => {
  await show([pr("1", 5, "assigned")]);
  const wrap = screen.getByRole("button", { name: "ações rápidas" }).parentElement!;
  await act(async () => {
    fireEvent.pointerEnter(wrap, { pointerType: "mouse" });
  });
  expect(document.querySelector("[data-quick-actions]")).toBeTruthy();
  await act(async () => {
    fireEvent.pointerLeave(wrap, { pointerType: "mouse" });
  });
  expect(document.querySelector("[data-quick-actions]")).toBeNull();
  await act(async () => {
    fireEvent.pointerEnter(wrap, { pointerType: "mouse" });
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "ações rápidas" }));
  });
  await act(async () => {
    fireEvent.pointerLeave(wrap, { pointerType: "mouse" });
  });
  expect(document.querySelector("[data-quick-actions]")).toBeTruthy();
});
