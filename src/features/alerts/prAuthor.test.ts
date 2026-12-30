import { describe, expect, test } from "bun:test";
import type { AgendaItem } from "../../lib/api";
import { buildCards } from "./alertGroups";
import { prRoom } from "./enlarge";
import { authorOf } from "./prAuthor";

const event = (over: Partial<AgendaItem>): AgendaItem => ({ id: "pr:ci:acme/atlas#1", title: "x", start: "", end: "", all_day: false, location: "", meet: "", link: "https://github.com/acme/atlas/pull/1", tag: "ci", ...over });
const who = (login: string, avatar = "") => ({ name: "", login, avatar });
const card = (...events: AgendaItem[]) => buildCards(events)[0]!;

describe("the face on a pull request alert", () => {
  test("is who opened it, not who acted last", () => {
    expect(authorOf(card(event({ author: who("ana", "https://avatars.githubusercontent.com/u/1"), sender: who("bruno") })))).toEqual({ name: "ana", login: "ana", photo: "https://avatars.githubusercontent.com/u/1" });
  });
  test("is found in any event of the same PR", () => {
    const mention = event({ id: "mention:github:1", tag: "github", sender: who("bruno") });
    expect(authorOf(card(event({ author: who("ana") }), mention))?.login).toBe("ana");
  });
  test("falls back to the picture GitHub keeps by login, which GitLab does not have", () => {
    expect(authorOf(card(event({ author: who("ana") })))?.photo).toBe("https://avatars.githubusercontent.com/ana");
    expect(authorOf(card(event({ link: "https://gitlab.acme.io/g/p/-/merge_requests/2", author: who("ana") })))?.photo).toBe("");
  });
  test("is absent when nobody is known, or when the alert is about several PRs", () => {
    expect(authorOf(card(event({})))).toBeNull();
    expect(authorOf(card(event({ link: "", author: who("ana") })))).toBeNull();
  });
});

describe("the room of an enlarged pull request", () => {
  const used = { x: 32, y: 48 };
  test("takes a laptop screen almost whole and stops growing on a large one", () => {
    expect(prRoom({ width: 1280, height: 760 }, used)).toEqual({ width: 1248, height: 712 });
    expect(prRoom({ width: 3840, height: 2100 }, used)).toEqual({ width: 1360, height: 1060 });
  });
  test("counts the zoom of the pill and survives an unknown screen", () => {
    expect(prRoom({ width: 1280, height: 760 }, used, 125).width).toBe(992);
    expect(prRoom({ width: 0, height: 0 }, used)).toEqual({ width: 1360, height: 640 });
  });
});
