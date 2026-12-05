import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { GitView } from "./devTypes";

const calls: string[] = [];
/** Holds the next dev_git_get (the mount load) open so the test decides when its stale answer lands. */
let heldLoad: { resolve: (v: GitView) => void } | null = null;
const empty: GitView = { roots: [], depth: 2, repos: [], worktrees: [] };
const fresh: GitView = { roots: ["/work/fresh-root"], depth: 2, repos: [], worktrees: [] };

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "dev_git_get" && heldLoad === null) {
      return new Promise<GitView>((resolve) => {
        heldLoad = { resolve };
      });
    }
    if (cmd === "dev_git_root") return Promise.resolve(fresh);
    return Promise.resolve(empty);
  },
}));

const { default: DevGit } = await import("./DevGit");
const { ToastProvider } = await import("../../lib/toast");

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

beforeEach(() => {
  calls.length = 0;
  heldLoad = null;
});
afterEach(() => {
  cleanup();
});

test("a poll that started before an add-folder change cannot overwrite the newer roots", async () => {
  render(
    <ToastProvider>
      <DevGit />
    </ToastProvider>,
  );
  await settle();
  expect(heldLoad).not.toBeNull();

  const input = document.querySelector("form input") as HTMLInputElement;
  fireEvent.change(input, { target: { value: "/work/fresh-root" } });
  await act(async () => {
    fireEvent.submit(input.closest("form") as HTMLFormElement);
  });
  await settle();
  expect(screen.getByText("fresh-root")).toBeTruthy();

  // The stale mount load resolves after the change; its pre-change roots must be dropped.
  await act(async () => {
    heldLoad?.resolve({ roots: ["/work/stale-root"], depth: 2, repos: [], worktrees: [] });
  });
  await settle();
  expect(screen.queryByText("stale-root")).toBeNull();
  expect(screen.getByText("fresh-root")).toBeTruthy();
  expect(calls).toContain("dev_git_root");
});
