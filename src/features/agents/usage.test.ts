import { expect, test } from "bun:test";
import type { AgentAccount, AgentMeter, AgentSession } from "../../lib/api";
import { closest, levelOfUse, meterDetail, meterLabel, noticeOf, shortName, topMeter } from "./usage";

const meter = (over: Partial<AgentMeter> = {}): AgentMeter => ({ name: "", minutes: 300, used: 40, resets_at: 0, spent: null, budget: null, ...over });
const account = (over: Partial<AgentAccount> = {}): AgentAccount => ({ id: "a", tool: "claude", tool_name: "Claude Code", name: "pessoal", place: "", on: true, meters: [], error: "", own_status_line: false, ...over });
const session = (over: Partial<AgentSession> = {}): AgentSession => ({ account: "a", project: "loja-web", state: "waiting", at: 1, news: true, ...over });

test("the pill shows the limit that comes first, over every account", () => {
  const a = account({ meters: [meter({ used: 62 }), meter({ minutes: 10_080, used: 38 })] });
  const b = account({ id: "b", name: "trabalho", meters: [meter({ used: 21 }), meter({ minutes: 10_080, used: 71 })] });
  expect(topMeter(b)?.minutes).toBe(10_080);
  expect(closest({ accounts: [a, b], sessions: [] })?.account.id).toBe("b");
  expect(closest({ accounts: [account()], sessions: [] })).toBeNull();
  expect(closest({ accounts: [account({ meters: [meter({ used: 0 })] })], sessions: [] })?.used).toBe(0);
  expect(closest(null)).toBeNull();
});

test("a budget without a ceiling has no share to show, only the money", () => {
  const open = meter({ minutes: 0, used: null, spent: 3.2 });
  expect(topMeter(account({ meters: [open] }))).toBeNull();
  expect(meterDetail(open, 0)).toContain("sem teto");
  expect(meterDetail(meter({ spent: 28.5, budget: 50 }), 0)).toMatch(/28,50.*50,00/);
});

test("color warns only near the end", () => {
  expect([0, 74, 75, 89, 90, 100].map(levelOfUse)).toEqual(["", "", "warn", "warn", "danger", "danger"]);
});

test("each window has the name people use for it", () => {
  expect([300, 10_080, 1_440, 60].map((minutes) => meterLabel(meter({ minutes })))).toEqual(["5 horas", "Semana", "1 dia", "1 hora"]);
  expect(meterLabel(meter({ name: "Gemini" }))).toBe("Gemini, 5 horas");
  expect(meterLabel(meter({ minutes: 0 }))).toBe("Plano");
  expect(meterLabel(meter({ minutes: 0, spent: 1, budget: 2 }))).toBe("Orçamento");
});

test("the renewal says the day only when it is not today", () => {
  const now = new Date(2026, 9, 9, 10, 0).getTime();
  const at = (day: number, h: number) => meterDetail(meter({ resets_at: new Date(2026, 9, day, h, 20).getTime() }), now);
  expect(at(9, 14)).toBe("renova às 14:20");
  expect(at(12, 9)).toBe("renova segunda-feira, 09:20");
  expect(at(20, 9)).toBe("renova 20 de outubro, 09:20");
  expect(at(9, 8)).toBe("");
});

test("who waits comes before who ended, and two of them are counted", () => {
  const view = { accounts: [account(), account({ id: "b", tool: "opencode" as const, tool_name: "OpenCode", name: "" })], sessions: [session({ state: "done" as const, project: "api" }), session()] };
  expect(noticeOf(view)).toEqual({ state: "waiting", project: "loja-web", who: "Claude pessoal", count: 1 });
  expect(noticeOf({ ...view, sessions: [session(), session({ account: "b" })] })).toMatchObject({ count: 2, who: "Claude pessoal, OpenCode" });
  expect(noticeOf({ ...view, sessions: [session({ news: false })] })).toBeNull();
  expect(shortName(account({ tool: "codex", tool_name: "Codex", name: "" }))).toBe("Codex");
});
