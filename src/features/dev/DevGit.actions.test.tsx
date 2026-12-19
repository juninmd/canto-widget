import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { GitView } from "./devTypes";
import { t } from "../../i18n";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
let view: GitView;
let failGet = false;
let picked = "/code/novo";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "dev_git_get") return failGet ? Promise.reject("sem git") : Promise.resolve(view);
    if (cmd === "dev_git_root") {
      let roots = [...view.roots];
      if (args.add) roots = [...roots, String(args.add)];
      if (args.remove) roots = roots.filter((r) => r !== String(args.remove));
      view = { ...view, roots, depth: args.depth === null || args.depth === undefined ? view.depth : Number(args.depth) };
      return Promise.resolve(view);
    }
    if (cmd === "dev_git_fetch") return Promise.resolve(view);
    if (cmd === "dev_pick_folder") return Promise.resolve(picked);
    if (cmd === "dev_git_worktree_remove") return Promise.resolve(Boolean(args.deleteBranch));
    if (cmd === "dev_git_pull") return Promise.resolve("atualizado");
    return Promise.resolve(null);
  },
}));

const { default: DevGit } = await import("./DevGit");
const { ToastProvider } = await import("../../lib/toast");

const FIXTURE: GitView = {
  roots: ["~/projetos"],
  depth: 2,
  repos: [
    { path: "~/projetos/loja", name: "loja", root: "~/projetos", branch: "main", dirty: 3, ahead: 0, behind: 2, last: "" },
    { path: "~/projetos/painel", name: "painel", root: "~/projetos", branch: "feat/graficos", dirty: 0, ahead: 4, behind: 0, last: "" },
    { path: "~/projetos/docs", name: "docs", root: "~/projetos", branch: "main", dirty: 0, ahead: 0, behind: 0, last: "" },
  ],
  worktrees: [
    { repo: "loja", repo_path: "~/projetos/loja", path: "~/projetos/loja-fix-carrinho", branch: "fix/carrinho", safe: true, reason: "merged", count: 0 },
    { repo: "loja", repo_path: "~/projetos/loja", path: "~/projetos/loja-pix", branch: "feat/pix", safe: true, reason: "gone", count: 0 },
    { repo: "painel", repo_path: "~/projetos/painel", path: "~/projetos/painel-tema", branch: "feat/tema", safe: false, reason: "dirty", count: 2 },
    { repo: "painel", repo_path: "~/projetos/painel", path: "~/projetos/painel-graficos", branch: "feat/graficos", safe: false, reason: "open", count: 0 },
  ],
};

const mount = () =>
  render(
    <ToastProvider>
      <DevGit />
    </ToastProvider>,
  );

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

beforeEach(() => {
  calls.length = 0;
  view = structuredClone(FIXTURE);
  failGet = false;
  picked = "/code/novo";
});
afterEach(cleanup);

test("summary tiles, search and clear filter repositories, and a load error offers retry", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("loja")).toBeTruthy());
  const tile = (label: string) => screen.getByText(label).closest("button")!;

  fireEvent.click(tile(t("dev.git.filter.dirty")));
  expect(screen.getByText("loja")).toBeTruthy();
  expect(screen.queryByText("painel")).toBeNull();
  expect(screen.queryByText("docs")).toBeNull();

  fireEvent.click(tile(t("dev.git.filter.ahead")));
  expect(screen.getByText("painel")).toBeTruthy();
  expect(screen.queryByText("loja")).toBeNull();

  fireEvent.click(tile(t("dev.git.filter.behind")));
  expect(screen.getByText("loja")).toBeTruthy();
  expect(screen.queryByText("painel")).toBeNull();

  fireEvent.click(tile(t("dev.git.kpi.repos")));
  expect(screen.getByText("docs")).toBeTruthy();

  const search = screen.getByRole("searchbox", { name: t("dev.git.search") });
  fireEvent.change(search, { target: { value: "zzzz" } });
  expect(screen.getByText(t("dev.git.noMatch"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.clear") }));
  expect(screen.getByText("loja")).toBeTruthy();
  expect(search).toHaveProperty("value", "");

  fireEvent.change(search, { target: { value: "paine" } });
  expect(screen.getByText("painel")).toBeTruthy();
  expect(screen.queryByText("docs")).toBeNull();

  cleanup();
  failGet = true;
  mount();
  await waitFor(() => expect(screen.getByText("sem git")).toBeTruthy());
  failGet = false;
  fireEvent.click(screen.getByRole("button", { name: t("common.retry") }));
  await waitFor(() => expect(screen.getByText("loja")).toBeTruthy());
});

test("worktrees show the safety reason, let the user pick safe ones and clean with a copyable script", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("loja")).toBeTruthy());
  fireEvent.click(screen.getByRole("button", { name: /worktrees sincronizadas/ }));
  expect(screen.getByText(t("dev.git.wt.intro"))).toBeTruthy();
  expect((screen.getByRole("checkbox", { name: t("dev.git.wt.select", { path: "~/projetos/painel-tema" }) }) as HTMLInputElement).disabled).toBe(true);
  expect((screen.getByRole("checkbox", { name: t("dev.git.wt.select", { path: "~/projetos/loja-pix" }) }) as HTMLInputElement).checked).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.wt.fetch") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_fetch")).toBe(true));
  await waitFor(() => expect(screen.getByText(t("dev.git.wt.fetched"))).toBeTruthy());
  await waitFor(() => expect((screen.getByRole("button", { name: t("dev.git.wt.fetch") }) as HTMLButtonElement).disabled).toBe(false));

  const checkbox = screen.getByRole("checkbox", { name: t("dev.git.wt.select", { path: "~/projetos/loja-pix" }) }) as HTMLInputElement;
  fireEvent.click(checkbox);
  expect(checkbox.checked).toBe(false);
  expect(screen.getByRole("button", { name: t("dev.git.wt.remove", { n: 1 }) })).toBeTruthy();

  const branchSwitch = screen.getByRole("switch", { name: t("dev.git.wt.deleteBranch") }) as HTMLButtonElement;
  expect(branchSwitch.getAttribute("aria-checked")).toBe("true");
  fireEvent.click(branchSwitch);
  expect(branchSwitch.getAttribute("aria-checked")).toBe("false");

  fireEvent.click(screen.getByText(t("dev.git.wt.script")));
  const script = document.querySelector("details pre")?.textContent ?? "";
  expect(script).toContain("git -C '~/projetos/loja' worktree remove '~/projetos/loja-fix-carrinho'");
  expect(script).not.toContain("branch -d");

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.wt.remove", { n: 1 }) }));
  expect(document.querySelector(".sn-confirm__ask")?.textContent).toBe(t("dev.git.wt.confirm", { n: 1 }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.git.wt.confirm", { n: 1 }) }));
  await waitFor(() => {
    const call = calls.find((c) => c.cmd === "dev_git_worktree_remove");
    expect(call?.args).toEqual({ repo: "~/projetos/loja", path: "~/projetos/loja-fix-carrinho", deleteBranch: false });
  });
  await waitFor(() => expect(screen.getByText(t("dev.git.wt.done", { n: 1, b: 0 }))).toBeTruthy());
});

test("folders open, change depth, remove, add by path and browse", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("loja")).toBeTruthy());
  fireEvent.click(screen.getByRole("button", { name: new RegExp(t("dev.git.folders")) }));
  expect(screen.getAllByText("~/projetos").length).toBeGreaterThanOrEqual(1);
  expect(screen.getByText(t("dev.git.repoCount", { n: 3 }))).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "3" }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_root" && c.args.depth === 3)).toBe(true));
  await waitFor(() => expect(screen.getByRole("button", { name: "3" }).getAttribute("aria-pressed")).toBe("true"));

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.removeFolder", { path: "~/projetos" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_root" && c.args.remove === "~/projetos")).toBe(true));
  await waitFor(() => expect(screen.getByText(t("dev.git.noFolders"))).toBeTruthy());

  const input = screen.getByPlaceholderText(t("dev.git.pathPlaceholder")) as HTMLInputElement;
  fireEvent.change(input, { target: { value: "/code/extra" } });
  fireEvent.submit(input.closest("form")!);
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_root" && c.args.add === "/code/extra")).toBe(true));
  await waitFor(() => expect(screen.getByText("/code/extra")).toBeTruthy());

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.browse") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_pick_folder")).toBe(true));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_root" && c.args.add === "/code/novo")).toBe(true));
  await waitFor(() => expect(screen.getByText("/code/novo")).toBeTruthy());
});

test("a repository row opens a terminal, copies its path and pulls only when clean", async () => {
  const copied: string[] = [];
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText: (text: string) => (copied.push(text), Promise.resolve()) },
  });
  mount();
  await waitFor(() => expect(screen.getByText("loja")).toBeTruthy());

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.terminal", { name: "loja" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_terminal" && c.args.repo === "~/projetos/loja")).toBe(true));

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.copyPath", { name: "loja" }) }));
  expect(copied).toEqual(["~/projetos/loja"]);

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.pull", { name: "loja" }) }));
  await waitFor(() => expect(screen.getByText(t("dev.git.pullBlocked", { name: "loja" }))).toBeTruthy());
  expect(calls.some((c) => c.cmd === "dev_git_pull" && c.args.repo === "~/projetos/loja")).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: t("dev.git.pull", { name: "painel" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_git_pull" && c.args.repo === "~/projetos/painel")).toBe(true));
  await waitFor(() => expect(screen.getByText(t("dev.git.pulled", { name: "painel", msg: "atualizado" }))).toBeTruthy());
  await settle();
});
