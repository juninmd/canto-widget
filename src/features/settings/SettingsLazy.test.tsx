import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: string[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "drive_status") return Promise.resolve({ configured: true, embedded: true, connected: false, email: "" });
    if (cmd === "sync_get") return Promise.resolve(null);
    if (cmd === "backup_list") return Promise.resolve([]);
    if (cmd === "mcp_get") return Promise.resolve(null);
    if (cmd === "autostart_status") return Promise.resolve(false);
    if (cmd === "biometric_status") return Promise.resolve({ available: false, enabled: false, name: "" });
    if (cmd === "unlock_history") return Promise.resolve([]);
    if (cmd === "update_check") return Promise.resolve({ current: "0.0.0", latest: null, available: false, date: "" });
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  emit: () => Promise.resolve(),
  listen: () => Promise.resolve(() => {}),
}));

const { default: SettingsTab } = await import("./SettingsTab");
const { ToastProvider } = await import("../../lib/toast");

async function mount() {
  render(
    <ToastProvider>
      <SettingsTab
        onError={() => {}}
        hiddenTabs={[]}
        tabOrder={[]}
        onTabOrder={() => {}}
        onHiddenTabs={() => {}}
        layout="horizontal"
        onLayout={() => {}}
        pinned={false}
        onPinned={() => {}}
        reminderLead={5}
        onReminderLead={() => {}}
        onShowShortcuts={() => {}}
        focus={null}
      />
    </ToastProvider>,
  );
  await act(async () => {});
}

beforeEach(() => {
  calls.length = 0;
  localStorage.removeItem("canto.settingsGroups");
});
afterEach(() => {
  cleanup();
  localStorage.removeItem("canto.settingsGroups");
});

const toggle = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;

test("closed accordion groups stay unmounted: no IPC runs for their sections on open", async () => {
  await mount();
  for (const cmd of ["update_check", "drive_status", "backup_list", "sync_get", "mcp_get", "autostart_status"]) {
    expect(calls, cmd).not.toContain(cmd);
  }
  expect(screen.queryByRole("group", { name: "Tema" })).toBeTruthy();
});

test("opening a group mounts it once and keeps it mounted after closing", async () => {
  await mount();
  fireEvent.click(toggle("Aplicativo"));
  await act(async () => {});
  expect(calls).toContain("update_check");
  expect(calls).toContain("mcp_get");
  expect(screen.getByRole("group", { name: "Servidor MCP" })).toBeTruthy();

  const before = calls.filter((c) => c === "update_check").length;
  fireEvent.click(toggle("Aplicativo"));
  await act(async () => {});
  fireEvent.click(toggle("Aplicativo"));
  await act(async () => {});
  expect(calls.filter((c) => c === "update_check")).toHaveLength(before);
});

test("searching mounts and reveals only matching sections, then keeps them mounted", async () => {
  await mount();
  const box = screen.getByRole("searchbox", { name: "buscar ajuste" });
  fireEvent.change(box, { target: { value: "backup" } });
  await act(async () => {});
  expect(screen.getByRole("group", { name: "Backup" })).toBeTruthy();
  expect(calls).toContain("backup_list");
  expect(calls).not.toContain("update_check");
  expect(calls).not.toContain("drive_status");

  fireEvent.change(box, { target: { value: "" } });
  await act(async () => {});
  expect(toggle("Dados e contas").getAttribute("aria-expanded")).toBe("false");

  const before = calls.filter((c) => c === "backup_list").length;
  fireEvent.click(toggle("Dados e contas"));
  await act(async () => {});
  expect(screen.getByRole("group", { name: "Backup" })).toBeTruthy();
  expect(calls.filter((c) => c === "backup_list")).toHaveLength(before);
});
