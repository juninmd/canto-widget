import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: { cmd: string; args: unknown }[] = [];
let side = "right";
let monitor: string | null = null;
let monitors = ["DP-1", "HDMI-2"];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: { side?: string; monitor?: string | null }) => {
    calls.push({ cmd, args });
    if (cmd === "alert_placement_set") ({ side, monitor } = { side: args.side ?? "right", monitor: args.monitor ?? null });
    if (cmd === "strip_monitors") return Promise.resolve(monitors);
    return Promise.resolve({ position: null, size: null, always_on_top: true, mini: false, sidebar: false, alert_side: side, alert_monitor: monitor });
  },
}));

const { default: AlertPlaceSection } = await import("./AlertPlaceSection");

afterEach(() => {
  cleanup();
  calls.length = 0;
  side = "right";
  monitor = null;
  monitors = ["DP-1", "HDMI-2"];
});

test("the user picks the side and the monitor of the pop-up, and both are saved together", async () => {
  render(<AlertPlaceSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => {
    fireEvent.click(screen.getByLabelText("esquerda"));
  });
  expect(calls.find((c) => c.cmd === "alert_placement_set")?.args).toEqual({ side: "left", monitor: null });
  await act(async () => {
    fireEvent.change(await screen.findByLabelText("monitor"), { target: { value: "HDMI-2" } });
  });
  expect(calls.filter((c) => c.cmd === "alert_placement_set").at(-1)?.args).toEqual({ side: "left", monitor: "HDMI-2" });
});

test("with a single monitor there is nothing to choose, only the side", async () => {
  monitors = ["DP-1"];
  render(<AlertPlaceSection onError={() => {}} />);
  await act(async () => {});
  expect(screen.queryByLabelText("monitor")).toBeNull();
  expect(screen.getByLabelText("esquerda")).toBeTruthy();
});
