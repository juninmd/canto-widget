import { expect, test } from "bun:test";
import type { AgendaItem, AgentsView, ForgeItem, ForgeLists } from "../lib/api";
import { EMPTY_BRIEF, type BriefData } from "../features/brief/useBrief";
import { tabAttention } from "./tabAttention";

const NOW = new Date("2026-12-14T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW.getTime() - h * 3_600_000).toISOString();

const pr = (n: number, extra: Partial<ForgeItem> = {}): ForgeItem => ({
  repo: "acme/atlas",
  number: n,
  reference: `acme/atlas#${n}`,
  title: `PR ${n}`,
  url: `https://github.com/acme/atlas/pull/${n}`,
  created_at: hoursAgo(3),
  updated_at: hoursAgo(1),
  comments: 0,
  is_pr: true,
  draft: false,
  author: "ana",
  ...extra,
});
const list = (items: ForgeItem[]) => ({ total: items.length, items });
const empty = list([]);
const lists = (patch: Partial<ForgeLists> = {}): ForgeLists => ({
  review_requested: empty,
  others_prs: empty,
  assigned: empty,
  my_prs: empty,
  my_issues: empty,
  ...patch,
});

const alert = (id: string, extra: Partial<AgendaItem> = {}): AgendaItem => ({
  id,
  title: id,
  start: NOW.toISOString(),
  end: "",
  all_day: false,
  location: "",
  meet: "",
  link: "",
  ...extra,
});

const session = (state: "working" | "waiting" | "done", news = true) => ({ account: "a", project: "loja-web", state, at: 1, news });
const view = (sessions: AgentsView["sessions"]): AgentsView => ({
  accounts: [{ id: "a", tool: "claude", tool_name: "Claude Code", name: "pessoal", place: "", on: true, meters: [], error: "", own_status_line: false }],
  sessions,
});

const brief = (patch: Partial<BriefData> = {}): BriefData => ({ ...EMPTY_BRIEF, ...patch });

test("each tab counts its own pending items: overdue reviews, failing CI, mail, invites and waiting agents", () => {
  const github = lists({
    review_requested: list([pr(1, { created_at: hoursAgo(55) }), pr(2, { created_at: hoursAgo(2) })]),
    others_prs: list([pr(4)]),
    my_prs: list([pr(3)]),
  });
  const gitlab = lists({
    review_requested: list([pr(5, { created_at: hoursAgo(50) })]),
    my_prs: list([pr(6, { conflict: true })]),
  });
  const data = brief({
    mail: { unread: 12, important: [] },
    mentions: 2,
    forges: { github, gitlab, githubSignals: { ci: { "acme/atlas#3": "failure" } } },
  });
  const alerts = [alert("invite:e1"), alert("evt-1"), alert("evt-2"), alert("task:t1"), alert("pr:ci:acme/atlas#1"), alert("status:aurora")];
  const agents = view([session("waiting"), session("waiting"), session("working"), session("done", false)]);
  expect(tabAttention({ unlocked: true, privacy: false, now: NOW, brief: data, alerts, agents })).toEqual({
    github: 5,
    gitlab: 2,
    gmail: 12,
    agenda: 3,
    agents: 2,
  });
});

test("nothing pending leaves the bar clean, and finished or old news agents do not ask for attention", () => {
  expect(
    tabAttention({
      unlocked: true,
      privacy: false,
      now: NOW,
      brief: brief({ forges: { github: lists(), gitlab: null, githubSignals: {} } }),
      alerts: [alert("task:t1"), alert("mention:github:acme/atlas#1:2")],
      agents: view([session("done"), session("waiting", false)]),
    }),
  ).toEqual({});
});

test("a locked vault or privacy mode returns no badges at all", () => {
  const input = {
    now: NOW,
    brief: brief({ mail: { unread: 9, important: [] }, mentions: 4, forges: { github: lists({ my_prs: list([pr(1, { conflict: true })]) }), gitlab: null, githubSignals: {} } }),
    alerts: [alert("invite:e1")],
    agents: view([session("waiting")]),
  };
  expect(tabAttention({ ...input, unlocked: false, privacy: false })).toEqual({});
  expect(tabAttention({ ...input, unlocked: true, privacy: true })).toEqual({});
});

test("counts stop at 99 so the badge never grows past two digits", () => {
  const agents = view(Array.from({ length: 130 }, () => session("waiting")));
  const out = tabAttention({
    unlocked: true,
    privacy: false,
    now: NOW,
    brief: brief({ mail: { unread: 250, important: [] }, mentions: 180, forges: { github: lists(), gitlab: null, githubSignals: {} } }),
    alerts: [],
    agents,
  });
  expect(out.gmail).toBe(99);
  expect(out.github).toBe(99);
  expect(out.agents).toBe(99);
});

test("unread mentions ride on GitHub when both forges are connected, and on GitLab when it is the only one", () => {
  const both = tabAttention({
    unlocked: true,
    privacy: false,
    now: NOW,
    brief: brief({ mentions: 3, forges: { github: lists(), gitlab: lists(), githubSignals: {} } }),
    alerts: [],
    agents: null,
  });
  expect(both.github).toBe(3);
  expect(both.gitlab).toBeUndefined();
  const gitlabOnly = tabAttention({
    unlocked: true,
    privacy: false,
    now: NOW,
    brief: brief({ mentions: 3, forges: { github: null, gitlab: lists(), githubSignals: {} } }),
    alerts: [],
    agents: null,
  });
  expect(gitlabOnly.gitlab).toBe(3);
  expect(gitlabOnly.github).toBeUndefined();
  const disconnected = tabAttention({
    unlocked: true,
    privacy: false,
    now: NOW,
    brief: brief({ mentions: 3 }),
    alerts: [],
    agents: null,
  });
  expect(disconnected).toEqual({});
});
