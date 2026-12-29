import { expect, test } from "bun:test";
import type { HelperView } from "../../lib/api";
import { DISMISSED, isFresh, LINE_MS, openTips, poses, remember, sayTip, stretch, tipsOf, type Told } from "./tips";

const NOW = new Date(2026, 11, 28, 14, 0).getTime();
const at = (h: number, m = 0) => new Date(2026, 11, 28, h, m).getTime();
const pick = (id: string) => ({ id, title: `Tarefa ${id}`, left_min: 25, estimate_min: 30, tracked_secs: 300, high: true, late: false });
const calm: HelperView = { day: "2026-12-28", next: [], free_until: null, pause_since: null, rain: null, birthdays: [], close: null };
const full: HelperView = {
  day: "2026-12-28",
  next: [pick("a"), pick("b")],
  free_until: at(15, 30),
  pause_since: at(12, 20),
  rain: { title: "Dentista", place: "Rua das Flores, 10", start_ms: at(16), from: "15:00", to: "17:00", chance: 80 },
  birthdays: ["Ana Souza"],
  close: { done: 1, open: [{ id: "a", title: "Tarefa a" }, { id: "c", title: "Tarefa c" }] },
};
const none = new Set<string>();
const moods = (v: HelperView, told: Told = {}, skip = none) => openTips(tipsOf(v, skip, 0, NOW), told).map((tip) => tip.mood);

test("nothing to say means no tip, and the rain comes before everything else", () => {
  expect(moods(calm)).toEqual([]);
  expect(moods(full)).toEqual(["rain", "pause", "party", "wave", "letter"]);
});

test("the rain of an appointment that already began is no longer news", () => {
  expect(moods({ ...full, rain: { ...full.rain!, start_ms: NOW } })).not.toContain("rain");
});

test("an answered tip leaves the card, but the next task can always be asked for", () => {
  const told = Object.fromEntries(tipsOf(full, none, 0, NOW).map((tip) => [tip.key, DISMISSED]));
  expect(moods(full, told)).toEqual(["letter"]);
  expect(Object.keys(told).every((key) => !isFresh(told, key, NOW))).toBe(true);
});

test("asking for another goes round the list and skips what was dealt with", () => {
  const suggested = (skip: string[], turn: number) => {
    const tip = tipsOf({ ...calm, next: full.next }, new Set(skip), turn, NOW)[0];
    return tip?.mood === "letter" ? tip.pick.id : null;
  };
  expect([0, 1, 2].map((turn) => suggested([], turn))).toEqual(["a", "b", "a"]);
  expect(suggested(["a"], 0)).toBe("b");
  expect(suggested(["a", "b"], 0)).toBeNull();
});

test("a line is news for ten minutes; the rain and a birthday keep the pose after that", () => {
  const [rain, pause] = tipsOf(full, none, 0, NOW);
  const told = { [rain.key]: NOW - LINE_MS, [pause.key]: NOW - LINE_MS };
  expect(isFresh({ [pause.key]: NOW - 1 }, pause.key, NOW)).toBe(true);
  expect([rain, pause].map((tip) => isFresh(told, tip.key, NOW))).toEqual([false, false]);
  expect([rain, pause].map((tip) => poses(tip, told, NOW))).toEqual([true, false]);
  // A clock set back would otherwise keep the line up for as long as it went back.
  expect(isFresh({ [pause.key]: NOW + 60_000 }, pause.key, NOW)).toBe(false);
});

test("what was said is forgotten after two days, so the record never grows", () => {
  const old = { "letter:2026-12-20": 1, "rain:1000": 1, "junk:x": 1, "wave:2026-12-27": 2 };
  expect(remember(old, "party:2026-12-28", 5, NOW)).toEqual({ "wave:2026-12-27": 2, "party:2026-12-28": 5 });
});

test("each tip reads as a sentence, with counts that agree", () => {
  const [rain, pause, party, wave, letter] = tipsOf(full, none, 0, NOW).map((tip) => sayTip(tip, NOW));
  expect(rain).toMatchObject({ line: "Chuva a partir das 15:00", aside: "Dentista · 16:00" });
  expect(rain.detail).toBe("Chuva das 15:00 às 17:00, 80% de chance. Dentista começa às 16:00, em Rua das Flores, 10.");
  expect(pause.line).toBe("1 h 40 sem parar");
  expect(party.line).toBe("Hoje é aniversário de Ana Souza");
  expect(wave).toMatchObject({ line: "Você concluiu 1 tarefa hoje", aside: "faltam 2", detail: "Ficaram 2 abertas: Tarefa a, Tarefa c" });
  expect(letter).toMatchObject({ line: "Que tal Tarefa a?", aside: "livre até 15:30", detail: "25 min · prioridade alta · agenda livre até 15:30" });
});

test("a day with nothing left, a free day and a crowd of birthdays have their own words", () => {
  const says = (v: Partial<HelperView>) => sayTip(tipsOf({ ...calm, ...v }, none, 0, NOW)[0], NOW);
  expect(says({ close: { done: 3, open: [] } })).toMatchObject({ aside: undefined, detail: "Nada ficou para trás. Bom descanso!" });
  expect(says({ next: [{ ...pick("a"), left_min: null, high: false }] }).detail).toBe("sem compromissos até o fim do dia");
  expect(says({ birthdays: ["Ana", "Beto"] }).line).toBe("Hoje é aniversário de Ana e Beto");
  expect(says({ birthdays: ["Ana", "Beto", "Caio"] })).toMatchObject({ line: "Hoje é aniversário de Ana e mais 2", detail: "Ana, Beto, Caio" });
});

test("time is told in hours and minutes", () => {
  expect([45, 60, 90, 125].map(stretch)).toEqual(["45 min", "1 h", "1 h 30", "2 h 5"]);
});
