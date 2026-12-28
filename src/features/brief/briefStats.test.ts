import { expect, test } from "bun:test";
import { briefStats } from "./briefStats";

const base = { meetings: 0, invites: 0, openTasks: 0, reviews: 0, ciFailing: 0, mine: 0, mentions: 0, unread: 0 };
const byId = (input: Partial<typeof base>) => {
  const stats = briefStats({ ...base, ...input });
  return Object.fromEntries(stats.map((s) => [s.id, s]));
};

test("an empty day shows every number at zero and disabled", () => {
  expect(briefStats(base)).toEqual([
    { id: "agenda", n: 0, shown: false },
    { id: "tasks", n: 0, shown: false },
    { id: "code", n: 0, shown: false },
    { id: "mail", n: 0, shown: false },
  ]);
});

test("agenda counts meetings and unanswered invites together", () => {
  const s = byId({ meetings: 5, invites: 1 });
  expect(s.agenda.n).toBe(6);
  expect(s.agenda.shown).toBe(true);
  expect(byId({ invites: 1 }).agenda).toEqual({ id: "agenda", n: 1, shown: true });
});

test("code counts reviews and failing CI, in danger tone when CI is failing", () => {
  const s = byId({ reviews: 3, ciFailing: 2, mine: 2 });
  expect(s.code.n).toBe(5);
  expect(s.code.shown).toBe(true);
  expect(s.code.danger).toBe(true);
  const calm = byId({ reviews: 1, mine: 1 });
  expect(calm.code.n).toBe(1);
  expect(calm.code.danger).toBeUndefined();
});

test("the code block stays reachable with only my PRs or mentions", () => {
  expect(byId({ mine: 2 }).code).toEqual({ id: "code", n: 0, shown: true });
  expect(byId({ mentions: 1 }).code).toEqual({ id: "code", n: 0, shown: true });
  expect(byId({}).code).toEqual({ id: "code", n: 0, shown: false });
});

test("the agenda and code numbers match the folded summaries' sources", () => {
  const s = byId({ meetings: 2, invites: 1, reviews: 4, ciFailing: 1, mine: 1 });
  expect(String(s.agenda.n)).toBe("3");
  expect(String(s.code.n)).toBe("5");
});
