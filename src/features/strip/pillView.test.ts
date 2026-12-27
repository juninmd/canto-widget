import { expect, test } from "bun:test";
import type { StripDayEvent, StripSnapshot } from "../../lib/api";
import { calmItems, joinable, pickView, restOfDay } from "./pillView";
import { focusSecs, type SharedFocus } from "./sharedFocus";

const NOW = new Date(2026, 9, 9, 10, 0).getTime();
const at = (min: number, title = "Daily", meet = true): StripDayEvent => ({ title, start_ms: NOW + min * 60_000, place: "", meet });
const focus: SharedFocus = { title: "Revisar o PR", estimateMin: 45, savedSecs: 60, flushedAt: NOW };
const base: StripSnapshot = {
  cpu: 20, memory: 50, disk: null, network: [0, 0], gpu: null, temp: null, market: null, health: { down: 0, total: 0 },
  history: null, weather: { temp: 20, condition: "rain" }, event: null, reviews: 0, battery: null, tasks: 3, notices: 0,
};

test("a meeting takes the pill only around its start, and beats the focus", () => {
  const kind = (min: number) => pickView({ ...base, agenda: [at(min)] }, focus, NOW).kind;
  expect(kind(11)).toBe("focus");
  expect(kind(10)).toBe("meeting");
  expect(kind(0)).toBe("meeting");
  expect(kind(-5)).toBe("meeting");
  expect(kind(-6)).toBe("focus");
});

test("a code someone is waiting to type beats even a meeting", () => {
  const code = { value: "482913", from: "Exemplo", at: NOW };
  expect(pickView({ ...base, agenda: [at(1)], code }, focus, NOW)).toEqual({ kind: "code", code });
});

test("a screenshot, gone in seconds, comes before a meeting but after a code", () => {
  const shot = { id: "ab12", width: 1920, height: 1080 };
  const code = { value: "482913", from: "Exemplo", at: NOW };
  expect(pickView({ ...base, agenda: [at(1)], shot }, focus, NOW)).toEqual({ kind: "shot", shot });
  expect(pickView({ ...base, shot, code }, focus, NOW).kind).toBe("code");
});

test("an agent that waits for the person comes after a meeting and before the focus", () => {
  const account = { id: "a", tool: "claude" as const, tool_name: "Claude Code", name: "trabalho", place: "", on: true, meters: [], error: "", own_status_line: false };
  const agents = (state: "waiting" | "working", news: boolean) => ({ accounts: [account], sessions: [{ account: "a", project: "loja-web", state, at: NOW, news }] });
  const view = pickView({ ...base, agents: agents("waiting", true) }, focus, NOW);
  expect(view).toEqual({ kind: "agent", notice: { state: "waiting", project: "loja-web", who: "Claude trabalho", count: 1 } });
  expect(pickView({ ...base, agenda: [at(1)], agents: agents("waiting", true) }, focus, NOW).kind).toBe("meeting");
  expect(pickView({ ...base, agents: agents("waiting", false) }, focus, NOW).kind).toBe("focus");
  expect(pickView({ ...base, agents: agents("working", false) }, null, NOW).kind).toBe("calm");
});

test("music only takes the place of the calm line", () => {
  const music = { title: "Faixa", artist: "Banda", playing: true, next: true };
  expect(pickView({ ...base, music }, null, NOW)).toEqual({ kind: "music", track: music });
  expect(pickView({ ...base, music }, focus, NOW).kind).toBe("focus");
  expect(pickView({ ...base, music, agenda: [at(1)] }, null, NOW).kind).toBe("meeting");
});

test("a long meeting under way does not hide the next one about to start", () => {
  const view = pickView({ ...base, agenda: [at(-90, "Workshop"), at(5, "Daily")] }, null, NOW);
  expect(view.kind === "meeting" && view.event.title).toBe("Daily");
  expect(view.kind === "meeting" && view.joinable).toBe(false);
});

test("only the event the join action opens offers the button", () => {
  const agenda = [at(1, "Sala", false), at(5, "Meet A"), at(9, "Meet B")];
  expect(agenda.map((e) => joinable(e, agenda))).toEqual([false, true, false]);
});

test("with nothing going on the pill is calm, even before the first reading", () => {
  expect(pickView(null, null, NOW).kind).toBe("calm");
  expect(pickView(base, null, NOW).kind).toBe("calm");
  expect(calmItems(["cpu"], null)).toEqual(["clock"]);
});

test("the calm line keeps the user's order but lets a problem jump ahead", () => {
  expect(calmItems(["tasks", "weather", "cpu"], base)).toEqual(["clock", "tasks", "weather"]);
  expect(calmItems(["tasks", "weather", "cpu"], { ...base, cpu: 95 })).toEqual(["clock", "cpu", "tasks"]);
});

test("zeros, the event and items with no reading stay out of the calm line", () => {
  expect(calmItems(["event", "reviews", "notices", "gpu", "clock"], base)).toEqual(["clock"]);
});

test("the summary stops at midnight and at three events", () => {
  const night = new Date(2026, 9, 9, 23, 50);
  const tomorrow = { ...at(0, "Amanhã"), start_ms: new Date(2026, 9, 10, 0, 0).getTime() };
  expect(restOfDay([tomorrow], night)).toEqual([]);
  expect(restOfDay([at(1), at(2), at(3), at(4)], new Date(NOW))).toHaveLength(3);
});

test("the focus clock adds the seconds since the last save and never runs backwards", () => {
  expect(focusSecs(focus, NOW + 5_400)).toBe(65);
  expect(focusSecs(focus, NOW - 5_000)).toBe(60);
});
