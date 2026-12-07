import { expect, test } from "bun:test";
import type { RepoInfo } from "../../lib/api";
import { repoHeight } from "./RepoTree";

const repo = (extra: Partial<RepoInfo> = {}): RepoInfo => ({
  id: "", name: "r", full_name: "o/r", group: "", description: "", url: "", private: false, fork: false, archived: false, stars: 0, forks: 0, open_issues: 0,
  language: "", updated_at: "", topics: [], avatar_url: "", group_avatar_url: "", default_branch: "main", ...extra,
});

test("a card is as tall as the parts it shows, so the windowed tree places every row exactly", () => {
  const bare = repoHeight(repo());
  expect(repoHeight(repo({ description: "x" }))).toBe(bare + 16);
  expect(repoHeight(repo({ language: "Rust" }))).toBe(bare + 18);
  expect(repoHeight(repo({ forks: 1 }))).toBe(repoHeight(repo({ open_issues: 1 })));
  expect(repoHeight(repo({ topics: ["a"] }))).toBe(bare + 22);
  expect(repoHeight(repo({ description: "x", language: "Rust", topics: ["a"] }))).toBe(bare + 16 + 18 + 22);
});
