import { expect, test } from "bun:test";
import type { WidgetItem } from "../../lib/api";
import { CATALOGS } from "../../i18n/catalogs";
import { FEED, NOW } from "../../../e2e/widgetsFixture";
import { CONTEXT_IDS, ITEM_IDS, PRIVATE } from "./catalog";
import { pillPart } from "./widgetPillText";
import { rowsOf, type RowInput } from "./widgetRows";

const input = (over: Partial<RowInput["feed"]> = {}): RowInput => ({ feed: { ...FEED, ...over }, focus: null, traffic: null, now: NOW.getTime() });
/** Drawn by their own components, not by rows. */
const OWN: WidgetItem[] = ["music", "capture"];

test("every item belongs to one subject and has a name in every language", () => {
  expect(new Set(ITEM_IDS).size).toBe(ITEM_IDS.length);
  for (const [lang, all] of Object.entries(CATALOGS)) {
    const words = all as Record<string, string>;
    for (const i of ITEM_IDS) expect(words[`widgets.item.${i}`], `${lang} ${i}`).toBeTruthy();
    for (const c of CONTEXT_IDS) expect(words[`widgets.context.${c}`], `${lang} ${c}`).toBeTruthy();
  }
});

test("with the vault locked no private item says anything, on the card or on the pill", () => {
  for (const item of PRIVATE) {
    expect(rowsOf(item, input({ locked: true })), item).toEqual([]);
    expect(pillPart(item, input({ locked: true })), item).toBeNull();
  }
});

test("an item that is not private still speaks with the vault locked", () => {
  for (const item of ITEM_IDS.filter((i) => !PRIVATE.has(i) && !OWN.includes(i))) expect(rowsOf(item, input({ locked: true })).length, item).toBeGreaterThan(0);
});

test("no reading yet, a reading that failed and nothing to show are three different lines", () => {
  const slow = { ...FEED.slow, docker: [] };
  const end = (more: object) => rowsOf("docker", input({ slow: { ...slow, ...more } }))[0].end;
  expect(new Set([end({ ready: [] }), end({ failed: ["docker"] }), end({})]).size).toBe(3);
});

test("the meeting can be joined from fifteen minutes before, and until then it says how long is left", () => {
  const start = FEED.now.agenda![0].start_ms;
  const when = (min: number) => rowsOf("event", { ...input(), now: start - min * 60_000 })[0];
  expect(when(15).act).toBe("join");
  expect(when(16).act).toBeUndefined();
  expect(when(16).end).toBeTruthy();
});

test("only the broken main counts on the pill, and its line leads to the failed job", () => {
  const broken = { repo: "aurora/api", job: "build", url: "https://github.com/aurora/api/actions/runs/1", sha: "a1" };
  const feed = input({ mains: [FEED.mains[0], { repo: "aurora/api", running: false, broken }] });
  expect(pillPart("main", feed)).toMatchObject({ tone: "danger" });
  expect(pillPart("main", feed)!.text).toContain("1");
  expect(rowsOf("main", feed)[1]).toMatchObject({ url: broken.url, sub: "build", tone: "danger" });
  expect(pillPart("main", input())).toMatchObject({ tone: "ok" });
});

test("two lines of one item never share a key", () => {
  const twice = { ...FEED.slow.git[0] };
  const feed = input({ slow: { ...FEED.slow, git: [twice, twice] } });
  for (const item of ITEM_IDS) {
    const keys = rowsOf(item, feed).map((r) => r.key);
    expect(new Set(keys).size, item).toBe(keys.length);
  }
});
