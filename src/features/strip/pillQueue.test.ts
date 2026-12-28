import { expect, test } from "bun:test";
import type { StripDayEvent, StripSnapshot } from "../../lib/api";
import type { SharedFocus } from "./sharedFocus";
import { pickView, pillQueue, type PillView } from "./pillView";

const NOW = new Date(2026, 9, 9, 10, 0).getTime();
const at = (min: number, title = "Daily", meet = true): StripDayEvent => ({ title, start_ms: NOW + min * 60_000, place: "", meet });
const focus: SharedFocus = { title: "Revisar o PR", estimateMin: 45, savedSecs: 60, flushedAt: NOW };
const base: StripSnapshot = {
  cpu: 20, memory: 50, disk: null, network: [0, 0], gpu: null, temp: null, market: null, health: { down: 0, total: 0 },
  history: null, weather: { temp: 20, condition: "rain" }, event: null, reviews: 0, battery: null, tasks: 3, notices: 0,
};
const account = { id: "a", tool: "claude" as const, tool_name: "Claude Code", name: "trabalho", place: "", on: true, meters: [], error: "", own_status_line: false };
const waiting = { accounts: [account], sessions: [{ account: "a", project: "loja-web", state: "waiting" as const, at: NOW, news: true }] };
const code = { value: "482913", from: "Loja Aurora", at: NOW };
const shot = { id: "ab12", width: 1920, height: 1080 };
const music = { title: "Manhã de feira", artist: "Trio Exemplo", playing: true, next: true };

const kinds = (queue: PillView[]) => queue.map((view) => view.kind);

test("the queue follows the exact order code, image, meeting, agent and focus", () => {
  const snap = { ...base, code, shot, agenda: [at(1)], agents: waiting, music };
  expect(kinds(pillQueue(snap, focus, NOW))).toEqual(["code", "shot", "meeting", "agent", "focus"]);
});

test("pickView stays the first item in the queue", () => {
  const snap = { ...base, code, agenda: [at(1)], agents: waiting };
  expect(pickView(snap, focus, NOW)).toEqual(pillQueue(snap, focus, NOW)[0]);
});

test("a meeting outside the ten before to five after window stays out", () => {
  const before = pillQueue({ ...base, agenda: [at(11)], music }, focus, NOW);
  expect(kinds(before)).toEqual(["focus"]);
  const after = pillQueue({ ...base, agenda: [at(-6)], music }, null, NOW);
  expect(kinds(after)).toEqual(["music"]);
  expect(kinds(pillQueue({ ...base, agenda: [at(10), at(-5)] }, null, NOW))).toEqual(["meeting", "meeting"]);
});

test("the join button stays with the event it opens", () => {
  const agenda = [at(1, "Sala", false), at(5, "Meet", true)];
  const meetings = pillQueue({ ...base, agenda }, null, NOW).filter((view) => view.kind === "meeting");
  expect(meetings.map((view) => view.kind === "meeting" && view.joinable)).toEqual([false, true]);
});

test("music only enters an empty queue, and calm never shares the queue", () => {
  expect(kinds(pillQueue({ ...base, music }, focus, NOW))).toEqual(["focus"]);
  expect(kinds(pillQueue({ ...base, music }, null, NOW))).toEqual(["music"]);
  expect(pillQueue({ ...base }, null, NOW)).toEqual([{ kind: "calm" }]);
  expect(pillQueue(null, null, NOW)).toEqual([{ kind: "calm" }]);
  for (const snap of [{ ...base, code }, { ...base, shot }, { ...base, agenda: [at(1)] }, { ...base, agents: waiting }, { ...base, music }]) {
    expect(kinds(pillQueue(snap, focus, NOW))).not.toContain("calm");
  }
});
