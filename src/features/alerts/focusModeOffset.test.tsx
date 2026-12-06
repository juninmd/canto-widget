import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render } from "@testing-library/react";

const calls: { cmd: string; args: unknown }[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: unknown) => {
    calls.push({ cmd, args });
    return Promise.resolve(cmd === "focus_summary" ? [] : null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ listen: () => Promise.resolve(() => {}) }));

const { useFocusSummary } = await import("./focusMode");

function Probe() {
  useFocusSummary(true, () => {});
  return null;
}

const offsetsSent = () => calls.filter((c) => c.cmd === "focus_offset").map((c) => (c.args as { offsetMin: number }).offsetMin);

// The clock moves (DST) while the app stays unlocked: only a re-send on focus keeps Rust's offset right.
let zoneMin = 180; // getTimezoneOffset() of UTC-3, so the offset is -180
const realOffset = Date.prototype.getTimezoneOffset;

beforeEach(() => {
  calls.length = 0;
  zoneMin = 180;
  Date.prototype.getTimezoneOffset = () => zoneMin;
});

afterEach(() => {
  cleanup();
  Date.prototype.getTimezoneOffset = realOffset;
});

async function focus() {
  await act(async () => {
    window.dispatchEvent(new Event("focus"));
    await new Promise((ok) => setTimeout(ok, 10));
  });
}

test("a window focus after the offset changed re-sends the new offset", async () => {
  render(<Probe />);
  await act(async () => {
    await new Promise((ok) => setTimeout(ok, 10));
  });
  expect(offsetsSent()).toEqual([-180]);

  zoneMin = -60; // DST shift to UTC+1
  await focus();
  expect(offsetsSent()).toEqual([-180, 60]);
});

test("a window focus with an unchanged offset sends nothing new", async () => {
  render(<Probe />);
  await act(async () => {
    await new Promise((ok) => setTimeout(ok, 10));
  });
  await focus();
  await focus();
  expect(offsetsSent()).toEqual([-180]);
});
