import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CronListing, DockerState, GitView, PortEntry } from "./devTypes";

const calls: string[] = [];
let docker: DockerState;
let ports: PortEntry[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "dev_docker_get") return Promise.resolve(docker);
    if (cmd === "dev_ports_list") return Promise.resolve(ports);
    if (cmd === "dev_git_get") return Promise.resolve<GitView>({ roots: [], depth: 2, repos: [], worktrees: [] });
    if (cmd === "dev_cron_list") return Promise.resolve<CronListing>({ platform: "cron", available: true, can_create: true, items: [] });
    return Promise.resolve(null);
  },
}));

const { default: DevTab } = await import("./DevTab");
const { ToastProvider } = await import("../../lib/toast");
const { t } = await import("../../i18n");

const dockerState = (running: boolean): DockerState => ({
  running,
  version: "27.0.0",
  containers: [],
  images: [],
  volumes: [],
  networks: [],
});

const mount = () =>
  render(
    <ToastProvider>
      <DevTab />
    </ToastProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  calls.length = 0;
  ports = [];
  docker = dockerState(false);
});
afterEach(cleanup);

test("Docker's sub-tab only exists while the engine runs, and the chosen sub-tab is remembered", async () => {
  const first = mount();
  await waitFor(() => expect(calls).toContain("dev_ports_list"));
  expect(screen.getByRole("tab", { name: t("dev.sub.ports") })).toBeTruthy();
  expect(screen.queryByRole("tab", { name: t("dev.sub.docker") })).toBeNull();
  first.unmount();

  localStorage.setItem("canto.devSub", "cron");
  docker = dockerState(true);
  mount();
  await waitFor(() => expect(screen.getByText(t("dev.cron.empty"))).toBeTruthy());
  expect(screen.getByRole("tab", { name: t("dev.sub.cron") }).getAttribute("aria-selected")).toBe("true");
  expect(calls).toContain("dev_cron_list");
  expect(screen.getByRole("tab", { name: t("dev.sub.docker") })).toBeTruthy();

  fireEvent.click(screen.getByRole("tab", { name: t("dev.sub.docker") }));
  await waitFor(() => expect(screen.getByText(t("dev.docker.running"))).toBeTruthy());
  expect(localStorage.getItem("canto.devSub")).toBe("docker");

  cleanup();
  docker = dockerState(false);
  mount();
  await waitFor(() => expect(calls.filter((c) => c === "dev_ports_list").length).toBeGreaterThan(1));
  expect(screen.getByRole("tab", { name: t("dev.sub.ports") }).getAttribute("aria-selected")).toBe("true");
  expect(screen.queryByRole("tab", { name: t("dev.sub.docker") })).toBeNull();
});

test("changing sub-tabs scrolls the pane back to the top", async () => {
  mount();
  await waitFor(() => expect(calls).toContain("dev_ports_list"));
  const scroller = document.querySelector("[data-dev-tab]") as HTMLElement;
  scroller.scrollTop = 140;
  fireEvent.click(screen.getByRole("tab", { name: t("dev.sub.tools") }));
  await waitFor(() => expect(scroller.getAttribute("data-dev-tab")).toBe("tools"));
  expect(scroller.scrollTop).toBe(0);
});
