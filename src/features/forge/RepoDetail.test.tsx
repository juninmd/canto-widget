import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

let calls: { cmd: string; args: unknown }[] = [];
let responses: Record<string, (args?: any) => Promise<unknown>> = {}; // eslint-disable-line @typescript-eslint/no-explicit-any

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push({ cmd, args });
    return (responses[cmd] ?? (() => Promise.resolve(null)))(args);
  },
}));

const { default: RepoDetail, clearReadmes } = await import("./RepoDetail");

const repo = (full_name: string) => ({
  id: "",
  name: full_name.split("/")[1],
  full_name,
  group: "",
  description: "",
  url: `https://github.com/${full_name}`,
  private: false,
  fork: false,
  archived: false,
  stars: 0,
  forks: 0,
  open_issues: 0,
  language: "",
  updated_at: "",
  topics: [],
  avatar_url: "",
  group_avatar_url: "",
  default_branch: "main",
});
const readme = (text: string) => ({ text, truncated: false, fetched_at: 1, limited_until: null });
const deferred = <T,>() => {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
};
const props = (r: ReturnType<typeof repo>) => ({ forge: "github" as const, repo: r, pinned: false, onPin: () => {}, onClose: () => {} });

async function settle(n = 5) {
  for (let i = 0; i < n; i++) await act(async () => {});
}

beforeEach(() => {
  clearReadmes();
  calls = [];
  responses = {};
});
afterEach(cleanup);

test("a README answered after another repository was selected is not shown for, or cached as, that repository", async () => {
  const a = deferred<ReturnType<typeof readme>>();
  const b = deferred<ReturnType<typeof readme>>();
  const pending: Record<string, typeof a> = { "octocat/alpha": a, "octocat/beta": b };
  responses.github_readme = (args) => pending[args.fullName].promise;

  const { rerender } = render(<RepoDetail {...props(repo("octocat/alpha"))} />);
  const detail = screen.getByRole("region", { name: "detalhes do repositório" });
  await act(async () => {
    fireEvent.click(within(detail).getByRole("button", { name: "ver README" }));
  });
  rerender(<RepoDetail {...props(repo("octocat/beta"))} />);
  a.resolve(readme("# Alpha\n\nSó do alpha."));
  await settle();

  await act(async () => {
    fireEvent.click(within(detail).getByRole("button", { name: "ver README" }));
  });
  await settle();
  expect(calls.find((c) => c.cmd === "github_readme" && (c.args as { fullName: string }).fullName === "octocat/beta")).toBeTruthy();
  expect(within(detail).queryByText(/Só do alpha/)).toBe(null);

  b.resolve(readme("# Beta\n\nSó do beta."));
  await waitFor(() => expect(within(detail).getByText(/Só do beta/)).toBeTruthy());
  expect(within(detail).queryByText(/Só do alpha/)).toBe(null);
});
