import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { WeatherDay } from "../../lib/api";
import WeatherDays from "./WeatherDays";

const day = (over: Partial<WeatherDay> = {}): WeatherDay => ({
  date: "2026-10-17",
  min: 10,
  max: 20,
  rain: 0,
  condition: "clear",
  sunrise: "",
  sunset: "",
  uv: 0,
  ...over,
});

afterEach(cleanup);

function renderDays(days: WeatherDay[], selected = 0, onPick: (index: number) => void = () => {}) {
  render(<WeatherDays days={days} selected={selected} onPick={onPick} index={11} />);
  return [...document.querySelectorAll("[data-weather-range]")].map((bar) => bar.firstElementChild as HTMLElement);
}

test("each day's bar sits on the shared weekly min..max scale", () => {
  const bars = renderDays([
    day({ date: "2026-10-17", min: 10, max: 20 }),
    day({ date: "2026-10-18", min: 20, max: 30 }),
  ]);
  expect(document.querySelector("[data-weather-days]")).toBeTruthy();
  expect(bars).toHaveLength(2);
  expect(bars.map((bar) => [bar.style.left, bar.style.width])).toEqual([
    ["0%", "50%"],
    ["50%", "50%"],
  ]);
  expect(bars[0].style.background).toContain("linear-gradient");
  expect(bars[0].closest("[data-weather-range]")?.getAttribute("aria-hidden")).toBe("true");
});

test("a flat range still draws a visible minimum-width bar on every day", () => {
  const bars = renderDays([
    day({ date: "2026-10-17", min: 20, max: 20 }),
    day({ date: "2026-10-18", min: 20, max: 20 }),
  ]);
  expect(bars.map((bar) => [bar.style.left, bar.style.width])).toEqual([
    ["0%", "6%"],
    ["0%", "6%"],
  ]);
});

test("a flat day at the weekly maximum stays visible inside the track", () => {
  const bars = renderDays([
    day({ date: "2026-10-17", min: 10, max: 20 }),
    day({ date: "2026-10-18", min: 20, max: 20 }),
  ]);
  expect(bars.map((bar) => [bar.style.left, bar.style.width])).toEqual([
    ["0%", "100%"],
    ["94%", "6%"],
  ]);
});

test("picking a day still calls onPick, even on the range bar inside the card", () => {
  const picked: number[] = [];
  const bars = renderDays(
    [
      day({ date: "2026-10-17" }),
      day({ date: "2026-10-18" }),
      day({ date: "2026-10-19" }),
    ],
    1,
    (index) => picked.push(index),
  );
  const cards = document.querySelectorAll("[data-weather-day]");
  expect(cards[1].getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(bars[2]);
  expect(picked).toEqual([2]);
});
