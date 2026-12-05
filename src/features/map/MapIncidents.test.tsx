import { expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { TrafficIncident } from "../../lib/api";
import { t } from "../../i18n";
import MapIncidents from "./MapIncidents";

const ACCIDENT: TrafficIncident = { kind: "accident", text: "Acidente", road: "Av. Aurora", delay_s: 540, km: 1.2, lat: -23.49, lon: -46.6, magnitude: 3 };
const JAM: TrafficIncident = { kind: "jam", text: "Congestionamento", road: "Marginal", delay_s: 300, km: 0.8, lat: -23.47, lon: -46.61, magnitude: 2 };

const noop = () => {};

test("a kind filter that disappears on refresh falls back to all instead of hiding the remaining incidents", () => {
  const { rerender } = render(<MapIncidents incidents={[ACCIDENT, JAM]} focused={null} onFocus={noop} />);
  fireEvent.click(screen.getByRole("button", { name: t("map.filter.accident") }));
  expect(screen.queryByText(JAM.text)).toBeNull();

  // The accident clears on refresh; only the jam is left and its chip is hidden, so the user has no control to reset the filter.
  rerender(<MapIncidents incidents={[JAM]} focused={null} onFocus={noop} />);
  expect(screen.getByText(JAM.text).closest("[data-map-incident]")).not.toBeNull();
  cleanup();
});
