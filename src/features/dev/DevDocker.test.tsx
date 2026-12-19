import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { t } from "../../i18n";
import { bytes } from "../system/system";
import type { DockerContainer, DockerState } from "./devTypes";

// Each logs request is held until the test resolves it, so the order of arrival is ours to pick.
const held: Record<string, (lines: string[]) => void> = {};
const calls: { cmd: string; args: Record<string, unknown> }[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "dev_docker_logs") {
      return new Promise<string[]>((resolve) => {
        held[args.name as string] = resolve;
      });
    }
    if (cmd === "dev_docker_prune") return Promise.resolve("1,2 GB liberados");
    return Promise.resolve(null);
  },
}));

const { default: DevDocker } = await import("./DevDocker");
const { ToastProvider } = await import("../../lib/toast");

const MB = 1024 ** 2;
const container = (name: string, o: Partial<DockerContainer> = {}): DockerContainer => ({
  id: `id-${name}`,
  name,
  image: `${name}:latest`,
  state: "running",
  status: "Up 2 minutes",
  health: "",
  ports: [],
  project: "",
  cpu: 0.5,
  mem: 32 * MB,
  ...o,
});

const state: DockerState = {
  running: true,
  version: "27.0.0",
  containers: [
    container("web", { ports: [3000], project: "loja", health: "ok", cpu: 2.4, mem: 64 * MB }),
    container("db", { ports: [5432], project: "loja" }),
    container("mailpit", { state: "exited", image: "axllent/mailpit", cpu: 0, mem: 0 }),
  ],
  images: [
    { id: "i1", name: "loja/api:dev", size: 200 * MB, age: "2 h", used: true },
    { id: "i2", name: "node:18", size: 900 * MB, age: "3 mo", used: false },
  ],
  volumes: [
    { name: "loja_pgdata", detail: "local", used: true },
    { name: "old_cache", detail: "local", used: false },
  ],
  networks: [{ name: "loja_default", detail: "bridge", used: true }],
};

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

const mount = (reload: () => Promise<void> = async () => {}) =>
  render(
    <ToastProvider>
      <DevDocker state={state} reload={reload} />
    </ToastProvider>,
  );

beforeEach(() => {
  calls.length = 0;
  for (const key of Object.keys(held)) delete held[key];
});
afterEach(cleanup);

test("a slower logs response for a previously opened container does not replace the selected one", async () => {
  mount();
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "web" }) }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "db" }) }));

  await act(async () => held.db(["db ready"]));
  await act(async () => held.web(["web stale line"]));
  await settle();

  expect(screen.queryByText("db ready") !== null).toBe(true);
  expect(screen.queryByText("web stale line") === null).toBe(true);
});

test("panes list resources by count and prune or remove only the unused ones", async () => {
  let reloads = 0;
  mount(async () => {
    reloads++;
  });
  expect(screen.getByText(t("dev.docker.running"))).toBeTruthy();
  expect(screen.getByText(t("dev.docker.version", { v: "27.0.0", up: 2, total: 3 }))).toBeTruthy();
  expect(screen.getByRole("tab", { name: t("dev.docker.sub.containers") }).textContent).toContain("3");

  fireEvent.click(screen.getByRole("tab", { name: t("dev.docker.sub.images") }));
  expect(screen.getByText("node:18")).toBeTruthy();
  expect(screen.getByText(t("dev.docker.unusedImages", { n: 1, size: bytes(900 * MB) }))).toBeTruthy();
  expect((screen.getByRole("button", { name: t("dev.docker.remove", { name: "loja/api:dev" }) }) as HTMLButtonElement).disabled).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.prune") }));
  expect(screen.getByText(t("dev.docker.pruneAsk"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.prune") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_docker_prune" && c.args.kind === "images")).toBe(true));

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.remove", { name: "node:18" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "rmi" && c.args.target === "i2")).toBe(true));

  fireEvent.click(screen.getByRole("tab", { name: t("dev.docker.sub.volumes") }));
  expect(screen.getByText("loja_pgdata")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.prune") }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.prune") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_docker_prune" && c.args.kind === "volumes")).toBe(true));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.remove", { name: "old_cache" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "volume-rm" && c.args.target === "old_cache")).toBe(true));

  fireEvent.click(screen.getByRole("tab", { name: t("dev.docker.sub.networks") }));
  expect(screen.getByText("loja_default")).toBeTruthy();
  expect(screen.getByText("bridge")).toBeTruthy();
  await waitFor(() => expect(reloads).toBeGreaterThan(0));
});

test("docker subtabs support roving keyboard navigation and link to the tabpanel", () => {
  mount();
  const containers = screen.getByRole("tab", { name: t("dev.docker.sub.containers") });
  expect(containers.getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe("dev-docker-tab-containers");

  containers.focus();
  fireEvent.keyDown(containers, { key: "ArrowRight" });
  const images = screen.getByRole("tab", { name: t("dev.docker.sub.images") });
  expect(images.getAttribute("aria-selected")).toBe("true");
  expect(document.activeElement?.id).toBe("dev-docker-tab-images");
  expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe("dev-docker-tab-images");

  fireEvent.keyDown(images, { key: "End" });
  expect(screen.getByRole("tab", { name: t("dev.docker.sub.networks") }).getAttribute("aria-selected")).toBe("true");
  fireEvent.keyDown(screen.getByRole("tab", { name: t("dev.docker.sub.networks") }), { key: "ArrowRight" });
  expect(screen.getByRole("tab", { name: t("dev.docker.sub.containers") }).getAttribute("aria-selected")).toBe("true");
});

test("container actions, ports and log levels stay inside the selected container", async () => {
  mount();
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.stop", { name: "web" }) }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.restart", { name: "web" }) }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.start", { name: "mailpit" }) }));
  await waitFor(() => {
    expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "stop" && c.args.target === "web")).toBe(true);
    expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "restart" && c.args.target === "web")).toBe(true);
    expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "start" && c.args.target === "mailpit")).toBe(true);
  });

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.openPort", { port: 3000 }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "open_link" && c.args.url === "http://localhost:3000")).toBe(true));

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "web" }) }));
  expect(screen.getByText(t("dev.docker.logsLoading"))).toBeTruthy();
  await act(async () => held.web(["INFO ok", "WARN slow", "ERROR boom"]));
  await settle();
  expect(screen.queryByText(t("dev.docker.logsLoading"))).toBeNull();
  expect(screen.getByText("INFO ok")).toBeTruthy();

  const levels = screen.getByRole("group", { name: t("dev.docker.logLevel") });
  fireEvent.click(within(levels).getByRole("button", { name: "ERROR" }));
  expect(screen.queryByText("INFO ok")).toBeNull();
  expect(screen.getByText("ERROR boom")).toBeTruthy();
  fireEvent.click(within(levels).getByRole("button", { name: "WARN" }));
  expect(screen.getByText("WARN slow")).toBeTruthy();
  expect(screen.getByText("ERROR boom")).toBeTruthy();

  fireEvent.click(within(levels).getByRole("button", { name: t("dev.ports.all") }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "web" }) }));
  expect(screen.queryByRole("group", { name: t("dev.docker.logLevel") })).toBeNull();
});

test("containers filter by text and running state, with a clear action and group controls", async () => {
  mount();
  const search = screen.getByRole("searchbox", { name: t("dev.docker.search") });
  fireEvent.change(search, { target: { value: "mail" } });
  expect(screen.getByText("mailpit", { exact: true })).toBeTruthy();
  expect(screen.queryByText("web")).toBeNull();
  fireEvent.change(search, { target: { value: "" } });

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.onlyRunning") }));
  expect(screen.queryByText("mailpit", { exact: true })).toBeNull();
  expect(screen.getByText("web")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.onlyRunning") }));

  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.stopGroup") }));
  await waitFor(() => {
    expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "stop" && c.args.target === "web")).toBe(true);
    expect(calls.some((c) => c.cmd === "dev_docker_action" && c.args.kind === "stop" && c.args.target === "db")).toBe(true);
  });

  fireEvent.change(search, { target: { value: "zzzz" } });
  expect(screen.getByText(t("dev.docker.emptyFiltered"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.clear") }));
  expect(screen.getByText("web")).toBeTruthy();
});
