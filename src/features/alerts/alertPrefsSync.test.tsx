import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import type { AlertDisplay } from "./alertPrefs";

const emitted: { event: string; payload?: unknown }[] = [];
const listeners = new Map<string, ((e: { payload?: unknown }) => void)[]>();

mock.module("@tauri-apps/api/event", () => ({
  emit: (event: string, payload?: unknown) => {
    emitted.push({ event, payload });
    return Promise.resolve();
  },
  listen: (event: string, cb: (e: { payload?: unknown }) => void) => {
    listeners.set(event, [...(listeners.get(event) ?? []), cb]);
    return Promise.resolve(() => {});
  },
}));

const { DEFAULT_DISPLAY, saveDisplay, useAlertDisplay } = await import("./alertPrefs");

function Probe() {
  const d = useAlertDisplay();
  return (
    <p data-testid="probe">
      {d.mode}|{d.layout}|{String(d.autoClose)}|{d.seconds}
    </p>
  );
}

beforeEach(() => {
  localStorage.clear();
  emitted.length = 0;
  listeners.clear();
});
afterEach(cleanup);

test("saving the auto-close setting broadcasts it to the pop-up window too", async () => {
  render(<Probe />);
  await act(async () => {});
  const next: AlertDisplay = { ...DEFAULT_DISPLAY, autoClose: true, seconds: 30, avatar: "right" };
  await act(async () => {
    saveDisplay(next);
  });
  expect(emitted).toContainEqual({ event: "canto://alert-display", payload: next });
  expect(screen.getByTestId("probe").textContent).toBe("card|h|true|30");
});

test("the pop-up follows the Tauri event when macOS never delivers the storage event", async () => {
  render(<Probe />);
  await act(async () => {});
  const next: AlertDisplay = { style: "card", arrive: "none", mode: "stack", layout: "v", autoClose: true, seconds: 60, avatar: "right" };
  await act(async () => {
    for (const cb of listeners.get("canto://alert-display") ?? []) cb({ payload: next });
  });
  expect(screen.getByTestId("probe").textContent).toBe("stack|v|true|60");
});
