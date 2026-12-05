import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { t } from "../../i18n";
import type { DockerContainer, DockerState } from "./devTypes";

// Each logs request is held until the test resolves it, so the order of arrival is ours to pick.
const held: Record<string, (lines: string[]) => void> = {};

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    if (cmd === "dev_docker_logs") {
      return new Promise<string[]>((resolve) => {
        held[args.name as string] = resolve;
      });
    }
    return Promise.resolve(null);
  },
}));

const { default: DevDocker } = await import("./DevDocker");
const { ToastProvider } = await import("../../lib/toast");

afterEach(cleanup);

const container = (name: string): DockerContainer => ({
  id: `id-${name}`,
  name,
  image: `${name}:latest`,
  state: "running",
  status: "Up 2 minutes",
  health: "",
  ports: [],
  project: "",
  cpu: 0,
  mem: 0,
} as DockerContainer);

const state: DockerState = {
  running: true,
  version: "27.0.0",
  containers: [container("web"), container("db")],
  images: [],
  volumes: [],
  networks: [],
};

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};

test("a slower logs response for a previously opened container does not replace the selected one", async () => {
  render(
    <ToastProvider>
      <DevDocker state={state} reload={async () => {}} />
    </ToastProvider>,
  );
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "web" }) }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.docker.logs", { name: "db" }) }));

  await act(async () => held.db(["db ready"]));
  await act(async () => held.web(["web stale line"]));
  await settle();

  expect(screen.queryByText("db ready") !== null).toBe(true);
  expect(screen.queryByText("web stale line") === null).toBe(true);
});
