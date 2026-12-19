import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render, waitFor } from "@testing-library/react";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
let ssid: string | null = "Rede-Trabalho";
let unlocked = true;
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "vault_status") return Promise.resolve({ exists: true, unlocked });
    if (cmd === "wifi_current") return Promise.resolve(ssid);
    if (cmd === "dnd_get") return Promise.resolve({ active: false, untilMs: null });
    return Promise.resolve(null);
  },
}));

const { useWifiProfile } = await import("./useWifiProfile");
const { profileStore, newProfile } = await import("./profiles");
const { setWindowShown } = await import("../../lib/windowShown");
const { ToastProvider } = await import("../../lib/toast");

function Probe() {
  useWifiProfile([], () => {});
  return null;
}

beforeEach(() => {
  calls.length = 0;
  ssid = "Rede-Trabalho";
  unlocked = true;
  setWindowShown(true);
  for (const p of profileStore.list()) profileStore.remove(p.id);
  profileStore.add(newProfile("Trabalho", { hidden: ["steam"], skin: "padrao", dnd: false }, "Rede-Trabalho"));
});
afterEach(() => {
  cleanup();
  setWindowShown(true);
  for (const p of profileStore.list()) profileStore.remove(p.id);
});

test("a hidden window does not look up the network", async () => {
  setWindowShown(false);
  render(
    <ToastProvider>
      <Probe />
    </ToastProvider>,
  );
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "wifi_current")).toBe(false);
});

test("a locked vault does not poll the network", async () => {
  unlocked = false;
  render(
    <ToastProvider>
      <Probe />
    </ToastProvider>,
  );
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "vault_status")).toBe(true);
  expect(calls.some((c) => c.cmd === "wifi_current")).toBe(false);
});

test("showing an unlocked window wakes the profile watcher", async () => {
  setWindowShown(false);
  render(
    <ToastProvider>
      <Probe />
    </ToastProvider>,
  );
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "wifi_current")).toBe(false);
  await act(async () => {
    setWindowShown(true);
  });
  await waitFor(() => expect(calls.some((c) => c.cmd === "wifi_current")).toBe(true));
});
