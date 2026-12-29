import { describe, expect, test } from "bun:test";
import type { AgendaItem, PrDetail, PrJob } from "../../lib/api";
import { fitRows, groupChecks, jobsOf, shortCheck } from "./checkGroups";
import { noteOf } from "./prNote";

const job = (name: string, state: PrJob["state"], label = ""): PrJob => ({ name, state, label, url: "", stage: "", seconds: 0 });
const event = (patch: Partial<AgendaItem>): AgendaItem => ({ id: "pr:ci:a/b#1", title: "t", start: "", end: "", all_day: false, location: "", meet: "", link: "https://github.com/a/b/pull/1", tag: "ci", ...patch });
const info = (jobs: PrJob[] | null) => ({ meta: null, loading: false, detail: jobs && ({ jobs } as PrDetail) });

describe("which checks the chips show", () => {
  test("what failed comes first and a job that repeats its result is one chip", () => {
    const groups = groupChecks([job("lint", "success"), job("lint", "failure"), job("e2e", "running"), job("lint", "failure")]);
    expect(groups.map((g) => [g.name, g.state, g.times])).toEqual([["lint", "failure", 2], ["e2e", "running", 1], ["lint", "success", 1]]);
  });
  test("splitting shows every run on its own, so each one can be opened", () => {
    expect(groupChecks([job("lint", "failure"), job("lint", "failure")], true).map((g) => g.times)).toEqual([1, 1]);
  });
  test("the same name with another reason (cancelled, timed out) is not merged", () => {
    expect(groupChecks([job("a", "failure"), job("a", "failure", "cancelado")]).length).toBe(2);
  });
  test("while the forge has not answered, a red CI shows the jobs that came with the alert", () => {
    const red = event({ attachments: [{ title: "build", url: "https://x.test/1", mime: "" }] });
    expect(jobsOf(red, info(null)).map((j) => [j.name, j.state])).toEqual([["build", "failure"]]);
    expect(jobsOf(red, info([job("test", "success")])).map((j) => j.name)).toEqual(["test"]);
    expect(jobsOf(event({ tag: "ready", attachments: red.attachments }), info(null))).toEqual([]);
  });
  test("a name loses its workflow and its long list, unless the job alone would say nothing", () => {
    expect(shortCheck("sast / SAST (trufflehog + trivy + semgrep + zizmor)")).toBe("SAST");
    expect(shortCheck("base-actions / validate")).toBe("base-actions validate");
    expect(shortCheck("test (windows)")).toBe("test (windows)");
  });
  test("only what fits in the lines is shown", () => {
    expect(fitRows([0, 0, 32, 32, 64], 2)).toBe(4);
    expect(fitRows([0, 0], 2)).toBe(2);
    expect(fitRows([], 2)).toBe(0);
  });
});

describe("what is said above the description", () => {
  test("a review keeps the words of its author and drops the line the header repeats", () => {
    const approved = event({ tag: "approved", description: "Marina aprovou este PR.\nótimo trabalho\nsó isso" });
    expect(noteOf(approved, true)).toBe("ótimo trabalho\nsó isso");
    expect(noteOf(event({ description: "2 falhou: build, lint." }), true)).toBe("");
  });
  test("without the forge's answer nothing is dropped", () => {
    expect(noteOf(event({ description: "2 falhou: build, lint." }), false)).toBe("2 falhou: build, lint.");
  });
  test("a mention is shown whole", () => {
    expect(noteOf(event({ id: "mention:github:a/b#1", tag: "github", description: "@ana: @voce olha?" }), true)).toBe("@ana: @voce olha?");
  });
});
