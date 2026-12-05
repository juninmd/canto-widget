import { afterEach, expect, spyOn, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import { api, type ForgeLists, type PrComment } from "../../lib/api";
import type { ForgeItem } from "./forgeTypes";
import { useForgeCommenters } from "./useForgeCommenters";

let spy: ReturnType<typeof spyOn<typeof api, "githubPrComments">> | undefined;
afterEach(() => spy?.mockRestore());

const pr = {
  repo: "acme/app",
  number: 7,
  title: "feat: x",
  url: "https://github.com/acme/app/pull/7",
  comments: 2,
  is_pr: true,
} as ForgeItem;
const lists = { my_prs: { total: 1, items: [pr] } } as unknown as ForgeLists;
const comment = {
  id: 1,
  author: "alice",
  author_type: "User",
  avatar_url: "",
  body: "nice",
  created_at: "2026-09-15T10:00:00Z",
  url: "https://github.com/acme/app/pull/7#issuecomment-1",
} as PrComment;

test("a PR whose comments failed to load is fetched again when the commenters view reopens", async () => {
  spy = spyOn(api, "githubPrComments").mockRejectedValueOnce(new Error("network down")).mockResolvedValue([comment]);

  const { result, rerender } = renderHook(({ active }) => useForgeCommenters("github", lists, active), { initialProps: { active: true } });
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(spy.mock.calls.length).toBe(1);
  expect(result.current.commenters).toEqual([]);

  // Items view, then commenters view again: the failed PR must not be treated as cached.
  rerender({ active: false });
  rerender({ active: true });
  await waitFor(() => expect(result.current.commenters.map((c) => c.login)).toEqual(["alice"]));
  expect(spy.mock.calls.length).toBe(2);
});

test("GitLab: count is 0 and no GitHub comments are fetched, even with commented PRs", async () => {
  const comments = spyOn(api, "githubPrComments").mockResolvedValue([comment]);
  spy = comments;

  const { result } = renderHook(() => useForgeCommenters("gitlab", lists, true));

  await waitFor(() => expect(result.current.loading).toBe(false));

  expect(result.current.count).toBe(0);
  expect(result.current.commenters).toEqual([]);
  expect(comments.mock.calls.length).toBe(0);
});

test("GitHub: count reflects PRs with comments and fetches their comments", async () => {
  const comments = spyOn(api, "githubPrComments").mockResolvedValue([comment]);
  spy = comments;

  const { result } = renderHook(() => useForgeCommenters("github", lists, true));

  await waitFor(() => expect(comments.mock.calls.length).toBe(1));

  expect(result.current.count).toBe(1);
});
