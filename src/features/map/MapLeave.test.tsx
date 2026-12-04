import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import type { TrafficTrip } from "../../lib/api";

const TRIP_A = { id: "ta", name: "Trabalho", icon: "work" as const, to: { name: "Av. Aurora, 900", detail: "", lat: -23.45, lon: -46.55 } };
const TRIP_B = { ...TRIP_A, id: "tb", name: "Casa" };

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    if (cmd !== "traffic_departures") return Promise.resolve(null);
    // Trip A fails; trip B never settles, so the loading line is what the user sees while it loads.
    return args.trip === "ta" ? Promise.reject("sem rota para Trabalho") : new Promise(() => {});
  },
}));

const { default: MapLeave } = await import("./MapLeave");

afterEach(cleanup);

test("a failed trip's error does not stay up while the next trip is still loading", async () => {
  const { rerender } = render(<MapLeave trip={TRIP_A as TrafficTrip} free={15} stamp={0} />);
  await act(async () => {});
  expect(screen.getByRole("alert").textContent).toBe("sem rota para Trabalho");

  rerender(<MapLeave trip={TRIP_B as TrafficTrip} free={15} stamp={0} />);
  await act(async () => {});
  expect(screen.queryByRole("alert") === null).toBe(true);
  expect(screen.getByText("prevendo os horários")).toBeTruthy();
});
