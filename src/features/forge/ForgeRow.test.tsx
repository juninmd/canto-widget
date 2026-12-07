import { afterEach, beforeEach, expect, test } from "bun:test";
import { cleanup, render, screen } from "@testing-library/react";
import type { ForgeItem } from "./forgeTypes";
import ForgeRow from "./ForgeRow";
import { takeSettled } from "./ciWatch";

const pr: ForgeItem = {
  repo: "octo/canto",
  number: 42,
  reference: "octo/canto#42",
  title: "Revisar o cofre",
  url: "https://github.com/octo/canto/pull/42",
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  comments: 0,
  is_pr: true,
  draft: false,
  author: "voce",
};

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test("a watch that ends while the row is shown stops offering itself, so it cannot re-add the watch", () => {
  localStorage.setItem("canto.ciWatch", JSON.stringify({ "octo/canto#42": "Revisar o cofre" }));
  const { rerender } = render(<ForgeRow item={pr} login="voce" forge="github" waiting={false} ci="running" />);
  expect(screen.getByRole("button", { name: /CI de Revisar o cofre/ }).getAttribute("aria-pressed")).toBe("true");

  // GithubTab removes the watch in takeSettled, then passes the finished CI down.
  takeSettled([{ repo: pr.repo, number: pr.number, status: "success" }]);
  rerender(<ForgeRow item={pr} login="voce" forge="github" waiting={false} ci="success" />);

  expect(screen.queryByRole("button", { name: /CI de Revisar o cofre/ }) === null).toBe(true);
  expect(JSON.parse(localStorage.getItem("canto.ciWatch") ?? "{}")).toEqual({});
});

test("a PR someone else opened in my repository says so on its row; the other reasons already have their own pill", () => {
  const { rerender } = render(<ForgeRow item={{ ...pr, author: "outra" }} login="voce" forge="github" waiting={false} reason="others" />);
  expect(screen.getByText("PR de terceiro")).toBeTruthy();
  rerender(<ForgeRow item={pr} login="voce" forge="github" waiting={false} reason="ci" />);
  expect(screen.queryByText("PR de terceiro") === null).toBe(true);
});
