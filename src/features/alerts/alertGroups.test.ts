import { describe, expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { buildCards, byProvider, prRefOf, providerOf, resolvedIds, splitStack } from "./alertGroups";

const base = { title: "t", start: "", end: "", all_day: false, location: "", meet: "" };
const pr = (id: number, repo: string, n: number, tag: string): AgendaItem => ({ ...base, id: `pr:${id}`, link: `https://github.com/${repo}/pull/${n}`, tag });
const mr = (id: number, tag: string): AgendaItem => ({ ...base, id: `pr:${id}`, link: "https://gitlab.com/infra/deploy/-/merge_requests/41", tag });
const meeting = (id: string): AgendaItem => ({ ...base, id, link: "https://calendar.google.com/x" });

describe("prRefOf", () => {
  test("reads GitHub PRs and GitLab MRs, ignores other links", () => {
    expect(prRefOf("https://github.com/juninmd/canto-widget/pull/171")).toMatchObject({ provider: "github", repo: "juninmd/canto-widget", number: 171, short: "canto-widget#171" });
    expect(prRefOf("https://gitlab.com/infra/deploy/-/merge_requests/41")).toMatchObject({ provider: "gitlab", repo: "infra/deploy", number: 41, short: "deploy!41" });
    expect(prRefOf("https://github.com/o/r/issues/1")).toBeNull();
    expect(prRefOf("not a url")).toBeNull();
    expect(prRefOf(undefined)).toBeNull();
  });
});

describe("providerOf", () => {
  test("never mixes a forge with the calendar", () => {
    expect(providerOf(pr(1, "o/r", 1, "ci"))).toBe("github");
    expect(providerOf(mr(2, "ci"))).toBe("gitlab");
    expect(providerOf(meeting("evt1"))).toBe("calendar");
    expect(providerOf({ ...base, id: "invite:1", link: "" })).toBe("calendar");
    expect(providerOf({ ...base, id: "status:x", link: "" })).toBe("other");
  });
});

describe("resolvedIds", () => {
  test("green CI settles the red one, a merge settles everything before it", () => {
    const events = [pr(1, "o/r", 5, "ci"), pr(2, "o/r", 5, "changes"), pr(3, "o/r", 5, "ci-pass")];
    expect([...resolvedIds(events)]).toEqual(["pr:1"]);
    expect(resolvedIds([...events, pr(4, "o/r", 5, "merged")]).size).toBe(3);
  });
  test("a newer red CI does not settle an older approval", () => {
    expect(resolvedIds([pr(1, "o/r", 5, "approved"), pr(2, "o/r", 5, "ci")]).size).toBe(0);
  });
});

describe("buildCards", () => {
  test("GitLab MR events are not folded into one card, GitHub ones are", () => {
    expect(buildCards([mr(1, "ci"), mr(2, "changes")]).map((c) => c.events.length)).toEqual([1, 1]);
    expect(buildCards([pr(1, "o/r", 5, "ci"), pr(2, "o/r", 5, "changes")])).toHaveLength(1);
  });
  test("events of one PR become one card with a timeline, newest first", () => {
    const cards = buildCards([pr(1, "o/r", 5, "ci"), pr(2, "o/r", 5, "changes"), pr(3, "o/r", 9, "assigned"), meeting("evt1")]);
    expect(cards).toHaveLength(3);
    const card = cards.find((c) => c.ref?.number === 5)!;
    expect(card.events.map((e) => e.id)).toEqual(["pr:2", "pr:1"]);
    expect(card.head.tag).toBe("ci");
  });
  test("a card whose events are all settled keeps no open event", () => {
    const [card] = buildCards([pr(1, "o/r", 5, "ci"), pr(2, "o/r", 5, "merged")]);
    expect(card!.open.map((e) => e.tag)).toEqual(["merged"]);
  });
  test("worst tone first and providers grouped apart", () => {
    const cards = buildCards([pr(1, "o/r", 1, "approved"), meeting("evt1"), pr(2, "o/r", 2, "ci")]);
    expect(cards[0]!.ref?.number).toBe(2);
    expect(byProvider(cards).map((g) => g.provider)).toEqual(["github", "calendar"]);
  });
});

describe("splitStack", () => {
  test("keeps three cards that ask for action, the rest wait in the queue, news goes to the tray", () => {
    const cards = buildCards([1, 2, 3, 4].map((n) => pr(n, "o/r", n, "ci")).concat(pr(9, "o/r", 9, "approved")));
    const { shown, queued, info } = splitStack(cards);
    expect(shown).toHaveLength(3);
    expect(queued).toHaveLength(1);
    expect(info).toHaveLength(1);
  });
});
