import { beforeEach, describe, expect, mock, test } from "bun:test";
import { renderHook, waitFor } from "@testing-library/react";
import type { ForgeItem, ForgeLists } from "./forgeTypes";

let calls: { cmd: string; args: unknown }[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push({ cmd, args });
    return Promise.resolve([]);
  },
}));

const { useForgeCommenters } = await import("./useForgeCommenters");

const pr: ForgeItem = {
  repo: "acme/widget",
  number: 7,
  reference: "acme/widget#7",
  title: "feat: lembretes",
  url: "https://example.test/acme/widget/7",
  created_at: "2026-09-01T00:00:00Z",
  updated_at: "2026-09-02T00:00:00Z",
  comments: 2,
  is_pr: true,
  draft: false,
  author: "me",
};

const lists = {
  my_prs: { total: 1, items: [pr] },
} as unknown as ForgeLists;

describe("useForgeCommenters", () => {
  beforeEach(() => {
    calls = [];
  });

  test("GitLab: count is 0 and no GitHub comments are fetched, even with commented PRs", async () => {
    const { result } = renderHook(() => useForgeCommenters("gitlab", lists, true));

    // Let the effect settle so a stray fetch cannot land after the assertions.
    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.count).toBe(0);
    expect(result.current.commenters).toEqual([]);
    expect(calls.some((c) => c.cmd === "github_pr_comments")).toBe(false);
  });

  test("GitHub: count reflects PRs with comments and fetches their comments", async () => {
    const { result } = renderHook(() => useForgeCommenters("github", lists, true));

    await waitFor(() => expect(calls.some((c) => c.cmd === "github_pr_comments")).toBe(true));

    expect(result.current.count).toBe(1);
  });
});
