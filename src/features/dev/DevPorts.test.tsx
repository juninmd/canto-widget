import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { PortEntry } from "./devTypes";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
let entries: PortEntry[] = [];
let failList = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "dev_ports_list") return failList ? Promise.reject("sem permissão") : Promise.resolve(entries);
    if (cmd === "dev_port_kill") return Promise.resolve(1);
    return Promise.resolve(null);
  },
}));

const { default: DevPorts } = await import("./DevPorts");
const { ToastProvider } = await import("../../lib/toast");
const { t } = await import("../../i18n");

const MB = 1024 ** 2;
const port = (o: Partial<PortEntry> & Pick<PortEntry, "port" | "pid" | "name" | "cmd">): PortEntry => ({
  proto: "TCP",
  addr: "127.0.0.1",
  ppid: 1,
  cwd: "/code/loja/web",
  mem: 100 * MB,
  exposed: false,
  ...o,
});

const FIXTURE: PortEntry[] = [
  port({ port: 3000, pid: 4121, name: "node", cmd: "node vite --port 3000", mem: 310 * MB }),
  port({ port: 9229, pid: 4121, name: "node", cmd: "node --inspect ./server.js", mem: 310 * MB }),
  port({ port: 5432, pid: 812, name: "postgres", cmd: "postgres -D /var/lib/data", cwd: "", mem: 96 * MB }),
  port({ port: 8080, pid: 5230, name: "java", cmd: "java -jar api.jar", cwd: "/code/loja/api", exposed: true }),
  port({ port: 5353, pid: 700, name: "avahi-daemon", cmd: "avahi-daemon: running", cwd: "", proto: "UDP", exposed: true }),
];

const mount = () =>
  render(
    <ToastProvider>
      <DevPorts />
    </ToastProvider>,
  );

const settle = async () => {
  for (let i = 0; i < 4; i++) await act(async () => {});
};
const seen = (text: string) => screen.queryAllByText(text).length > 0;

beforeEach(() => {
  localStorage.clear();
  calls.length = 0;
  failList = false;
  entries = FIXTURE;
});
afterEach(cleanup);

test("ports load with summary filters, and a row opens its command, sibling port and watch", async () => {
  mount();
  await waitFor(() => expect(seen("postgres")).toBe(true));
  expect(screen.getByRole("button", { name: t("dev.ports.stat.inUse", { n: 5 }) })).toBeTruthy();
  expect(screen.getByRole("button", { name: t("dev.ports.stat.tcp", { n: 4 }) })).toBeTruthy();
  expect(screen.getByRole("button", { name: t("dev.ports.stat.exposed", { n: 2 }) })).toBeTruthy();
  expect(seen("avahi-daemon"), "only dev processes are shown by default").toBe(false);

  fireEvent.click(screen.getAllByRole("button", { name: t("dev.ports.details", { name: "node" }) })[0]);
  expect(screen.getByText("node vite --port 3000")).toBeTruthy();
  expect(screen.getByText(new RegExp(t("dev.ports.alsoHolds", { ports: "9229" })))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.watch") }));
  expect(screen.getByText(t("dev.ports.watching"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.unwatch") }));
  expect(screen.queryByText(t("dev.ports.watching"))).toBeNull();
});

test("summary tiles, protocol chips, only-dev, group and sort change the visible ports", async () => {
  mount();
  await waitFor(() => expect(seen("postgres")).toBe(true));

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.onlyDev") }));
  expect(seen("avahi-daemon")).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.stat.exposed", { n: 2 }) }));
  expect(seen("avahi-daemon")).toBe(true);
  expect(seen("postgres")).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.stat.tcp", { n: 4 }) }));
  expect(seen("avahi-daemon")).toBe(false);
  expect(seen("postgres")).toBe(true);

  fireEvent.click(screen.getByRole("button", { name: "UDP" }));
  expect(seen("avahi-daemon")).toBe(true);
  expect(seen("postgres")).toBe(false);

  fireEvent.click(screen.getByRole("button", { name: "TCP" }));
  const search = screen.getByRole("searchbox", { name: t("dev.ports.search") });
  fireEvent.change(search, { target: { value: "postgres" } });
  expect(seen("postgres")).toBe(true);
  expect(seen("node")).toBe(false);

  fireEvent.keyDown(search, { key: "Escape" });
  expect(search).toHaveProperty("value", "");

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.options") }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.group") }));
  expect(screen.getByText(/^web · 2$/)).toBeTruthy();
  fireEvent.change(screen.getByLabelText(t("dev.ports.sort")), { target: { value: "mem" } });
  expect((screen.getByLabelText(t("dev.ports.sort")) as HTMLSelectElement).value).toBe("mem");
});

test("a numeric search tells who holds the port, favorites it and frees it", async () => {
  mount();
  await waitFor(() => expect(seen("postgres")).toBe(true));
  const search = screen.getByRole("searchbox", { name: t("dev.ports.search") });
  fireEvent.change(search, { target: { value: "3000" } });
  expect(screen.getByText(t("dev.ports.busyBy", { port: 3000, name: "node", pid: 4121 }))).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.addFav", { port: 3000 }) }));
  expect(JSON.parse(localStorage.getItem("canto.devFavPorts")!)).toEqual([3000]);
  const favorites = screen.getByRole("group", { name: t("dev.ports.favorites") });
  expect(within(favorites).getByText("3000")).toBeTruthy();
  fireEvent.click(within(favorites).getByRole("button", { name: t("dev.ports.removeFav", { port: 3000 }) }));
  expect(JSON.parse(localStorage.getItem("canto.devFavPorts")!)).toEqual([]);

  fireEvent.change(search, { target: { value: "9999" } });
  expect(screen.getByText(t("dev.ports.freeMsg", { port: 9999 }))).toBeTruthy();
  expect(screen.queryByRole("button", { name: t("dev.ports.freeIt") })).toBeNull();

  fireEvent.change(search, { target: { value: "3000" } });
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.freeIt") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_port_kill" && c.args.pid === 4121 && c.args.tree === false)).toBe(true));
});

test("ending a process asks first, and the tree action skips the row confirmation", async () => {
  mount();
  await waitFor(() => expect(seen("postgres")).toBe(true));
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.details", { name: "postgres" }) }));
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.killTree") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_port_kill" && c.args.pid === 812 && c.args.tree === true)).toBe(true));

  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.kill", { name: "postgres" }) }));
  expect(screen.getByText(t("dev.ports.confirmAsk", { name: "postgres" }))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.ports.confirmYes") }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_port_kill" && c.args.pid === 812 && c.args.tree === false)).toBe(true));
});

test("an empty filter result offers a clear action, and a read error keeps the list out of an empty state", async () => {
  mount();
  await waitFor(() => expect(seen("postgres")).toBe(true));
  const search = screen.getByRole("searchbox", { name: t("dev.ports.search") });
  fireEvent.change(search, { target: { value: "zzzz" } });
  expect(screen.getByText(t("dev.ports.emptyFiltered"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.clear") }));
  expect(seen("postgres")).toBe(true);

  cleanup();
  failList = true;
  mount();
  await settle();
  expect(screen.getByText("sem permissão")).toBeTruthy();
  expect(screen.queryAllByText(t("dev.ports.empty")).length).toBe(0);
  failList = false;
  fireEvent.click(screen.getByRole("button", { name: t("common.retry") }));
  await waitFor(() => expect(seen("postgres")).toBe(true));
});
