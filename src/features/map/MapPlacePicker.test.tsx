import { afterEach, expect, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { api, type TrafficSpot } from "../../lib/api";
import MapPlacePicker from "./MapPlacePicker";

const spot = (name: string): TrafficSpot => ({ name, detail: "", lat: -23.5, lon: -46.6 });

const realSearch = api.trafficSearch;
afterEach(() => {
  api.trafficSearch = realSearch;
  cleanup();
});

// A slow older search that answers after a newer one must not replace the newer results.
test("an older search answering last does not overwrite the newer query's results", async () => {
  const pending = new Map<string, (v: TrafficSpot[]) => void>();
  api.trafficSearch = (q: string) => new Promise<TrafficSpot[]>((resolve) => pending.set(q, resolve));

  render(<MapPlacePicker label="Destino" onPick={() => {}} />);
  const input = screen.getByLabelText("Destino");

  fireEvent.change(input, { target: { value: "Aurora" } });
  fireEvent.submit(input.closest("form")!);
  fireEvent.change(input, { target: { value: "Paulista" } });
  fireEvent.submit(input.closest("form")!);

  await act(async () => {
    pending.get("Paulista")!([spot("Av. Paulista")]);
  });
  await act(async () => {
    pending.get("Aurora")!([spot("Av. Aurora")]);
  });

  expect(screen.getByText("Av. Paulista")).toBeTruthy();
  expect(screen.queryByText("Av. Aurora") === null).toBe(true);
});

test("the spinner stays up while the newer search is still pending after the older one settles", async () => {
  const pending = new Map<string, (v: TrafficSpot[]) => void>();
  api.trafficSearch = (q: string) => new Promise<TrafficSpot[]>((resolve) => pending.set(q, resolve));

  render(<MapPlacePicker label="Destino" onPick={() => {}} />);
  const input = screen.getByLabelText("Destino");

  fireEvent.change(input, { target: { value: "Aurora" } });
  fireEvent.submit(input.closest("form")!);
  fireEvent.change(input, { target: { value: "Paulista" } });
  fireEvent.submit(input.closest("form")!);

  await act(async () => {
    pending.get("Aurora")!([spot("Av. Aurora")]);
  });

  expect(screen.getByRole("status")).toBeTruthy();
  expect(screen.queryByText("Av. Aurora") === null).toBe(true);
});
