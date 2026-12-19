import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { CronListing } from "./devTypes";
import { t } from "../../i18n";
import { describeCron } from "./cron";

const calls: { cmd: string; args: Record<string, unknown> }[] = [];
let listing: CronListing;
let failList = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "dev_cron_list") return failList ? Promise.reject("sem agendador") : Promise.resolve(listing);
    if (cmd === "dev_cron_change") {
      const action = String(args.action);
      if (action === "toggle") listing = { ...listing, items: listing.items.map((i) => (i.id === args.id ? { ...i, enabled: !i.enabled } : i)) };
      if (action === "remove") listing = { ...listing, items: listing.items.filter((i) => i.id !== args.id) };
      if (action === "add") {
        listing = {
          ...listing,
          items: [
            ...listing.items,
            { id: "new-task", name: String(args.name), expr: String(args.expr), command: String(args.command), enabled: true, last: "", next: "", raw: `0 9 * * 1-5 ${args.command}` },
          ],
        };
      }
      return Promise.resolve(null);
    }
    return Promise.resolve(null);
  },
}));

const { default: DevCron } = await import("./DevCron");
const { ToastProvider } = await import("../../lib/toast");

const BASE: CronListing = {
  platform: "cron",
  available: true,
  can_create: true,
  items: [
    { id: "backup", name: "Backup do banco", expr: "0 2 * * *", command: "~/bin/backup-db.sh", enabled: true, last: "ok", next: "", raw: "0 2 * * * ~/bin/backup-db.sh # canto: Backup do banco" },
    { id: "cache", name: "Limpar cache", expr: "*/30 * * * *", command: "rm -rf ~/.cache", enabled: true, last: "failed", next: "", raw: "*/30 * * * * rm -rf ~/.cache # canto: Limpar cache" },
    { id: "report", name: "Relatório semanal", expr: "0 9 * * 1", command: "node report.js", enabled: false, last: "", next: "", raw: "#canto-off# 0 9 * * 1 node report.js # canto: Relatório semanal" },
  ],
};

const mount = () =>
  render(
    <ToastProvider>
      <DevCron />
    </ToastProvider>,
  );

beforeEach(() => {
  calls.length = 0;
  failList = false;
  listing = structuredClone(BASE);
});
afterEach(cleanup);

test("summary tiles filter by all, active and failed, and an empty filter can be cleared", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("Backup do banco")).toBeTruthy());
  expect(screen.getByRole("button", { name: t("dev.cron.stat.tasks", { n: 3 }) }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getAllByText(/Próxima:/).length).toBeGreaterThanOrEqual(2);

  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.stat.active", { n: 2 }) }));
  expect(screen.getByText("Backup do banco")).toBeTruthy();
  expect(screen.getByText("Limpar cache")).toBeTruthy();
  expect(screen.queryByText("Relatório semanal")).toBeNull();

  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.stat.failed", { n: 1 }) }));
  expect(screen.getByText("Limpar cache")).toBeTruthy();
  expect(screen.queryByText("Backup do banco")).toBeNull();

  cleanup();
  listing = { ...listing, items: listing.items.filter((i) => i.id !== "cache") };
  mount();
  await waitFor(() => expect(screen.getByText("Backup do banco")).toBeTruthy());
  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.stat.failed", { n: 0 }) }));
  expect(screen.getByText(t("dev.cron.noMatch"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.clear") }));
  expect(screen.getByText("Backup do banco")).toBeTruthy();
  expect(screen.getByRole("button", { name: t("dev.cron.stat.tasks", { n: 2 }) }).getAttribute("aria-pressed")).toBe("true");
});

test("the new-task preview rejects invalid expressions, requires name and command, and clears only after success", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("Backup do banco")).toBeTruthy());
  expect(screen.getByText(describeCron("0 9 * * 1-5")!)).toBeTruthy();
  expect(screen.getByText(/^Próximas:/)).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.create") }));
  await waitFor(() => expect(screen.getByText(t("dev.cron.fill"))).toBeTruthy());
  expect(calls.some((c) => c.cmd === "dev_cron_change")).toBe(false);

  const name = document.getElementById("dev-cron-name") as HTMLInputElement;
  const expr = document.getElementById("dev-cron-expr") as HTMLInputElement;
  const command = document.getElementById("dev-cron-command") as HTMLInputElement;
  fireEvent.change(name, { target: { value: "Backup novo" } });
  fireEvent.change(command, { target: { value: "echo ok" } });
  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.create") }));
  await waitFor(() => {
    const call = calls.find((c) => c.cmd === "dev_cron_change" && c.args.action === "add");
    expect(call?.args).toMatchObject({ id: "", raw: "", name: "Backup novo", expr: "0 9 * * 1-5", command: "echo ok" });
  });
  await waitFor(() => expect(name.value).toBe(""));
  expect(command.value).toBe("");
  expect(screen.getByText(t("dev.cron.created"))).toBeTruthy();
  await waitFor(() => expect(screen.getByText("Backup novo")).toBeTruthy());

  fireEvent.change(expr, { target: { value: "bad cron" } });
  expect((screen.getByRole("button", { name: t("dev.cron.create") }) as HTMLButtonElement).disabled).toBe(true);
  expect(screen.getByText(t("dev.cron.invalid"))).toBeTruthy();
});

test("task rows run, toggle and ask before removing a task", async () => {
  mount();
  await waitFor(() => expect(screen.getByText("Backup do banco")).toBeTruthy());

  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.run", { name: "Backup do banco" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_cron_change" && c.args.action === "run" && c.args.id === "backup")).toBe(true));
  await waitFor(() => expect(screen.getByText(t("dev.cron.ran", { name: "Backup do banco" }))).toBeTruthy());

  const toggle = screen.getByRole("switch", { name: t("dev.cron.toggle", { name: "Limpar cache" }) });
  expect(toggle.getAttribute("aria-checked")).toBe("true");
  fireEvent.click(toggle);
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_cron_change" && c.args.action === "toggle" && c.args.id === "cache")).toBe(true));
  await waitFor(() => expect(screen.getByRole("switch", { name: t("dev.cron.toggle", { name: "Limpar cache" }) }).getAttribute("aria-checked")).toBe("false"));

  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.remove", { name: "Backup do banco" }) }));
  expect(screen.getByText(t("dev.cron.removeAsk"))).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: t("dev.cron.remove", { name: "Backup do banco" }) }));
  await waitFor(() => expect(calls.some((c) => c.cmd === "dev_cron_change" && c.args.action === "remove" && c.args.id === "backup")).toBe(true));
  await waitFor(() => expect(screen.queryByText("Backup do banco")).toBeNull());
});

test("unavailable scheduler, Windows notes and load errors each show their own state", async () => {
  listing = { platform: "windows", available: true, can_create: false, items: [{ id: "win", name: "Logon", expr: "", command: "powershell task.ps1", enabled: true, last: "", next: "2026-12-20T09:00:00", raw: "" }] };
  mount();
  await waitFor(() => expect(screen.getByText("Logon")).toBeTruthy());
  expect(screen.getByText(t("dev.cron.winNote"))).toBeTruthy();
  expect(screen.queryByRole("button", { name: t("dev.cron.create") })).toBeNull();
  expect(screen.getByText(t("dev.cron.source.windows"))).toBeTruthy();

  cleanup();
  listing = { platform: "cron", available: false, can_create: false, items: [] };
  mount();
  await waitFor(() => expect(screen.getByText(t("dev.cron.unavailable"))).toBeTruthy());

  cleanup();
  failList = true;
  listing = structuredClone(BASE);
  mount();
  await waitFor(() => expect(screen.getByText("sem agendador")).toBeTruthy());
  failList = false;
  fireEvent.click(screen.getByRole("button", { name: t("common.retry") }));
  await waitFor(() => expect(screen.getByText("Backup do banco")).toBeTruthy());
});
