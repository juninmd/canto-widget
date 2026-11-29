import { describe, expect, test } from "bun:test";
import { AUTO_CLOSE_CHOICES, DEFAULT_DISPLAY, parseDisplay, secondsLabel } from "./alertPrefs";

describe("parseDisplay", () => {
  test("nothing saved keeps one card per PR, horizontal, no auto close", () => {
    expect(parseDisplay(null)).toEqual(DEFAULT_DISPLAY);
    expect(DEFAULT_DISPLAY.mode).toBe("card");
  });
  test("keeps a valid choice", () => {
    expect(parseDisplay(JSON.stringify({ mode: "stack", layout: "v", autoClose: true, seconds: 30 }))).toEqual({
      mode: "stack",
      layout: "v",
      autoClose: true,
      seconds: 30,
    });
  });
  test("rejects a time outside the offered list and broken JSON", () => {
    expect(parseDisplay(JSON.stringify({ seconds: 7 })).seconds).toBe(DEFAULT_DISPLAY.seconds);
    expect(parseDisplay("{nope")).toEqual(DEFAULT_DISPLAY);
    expect(parseDisplay(JSON.stringify({ mode: "x", layout: "y" }))).toEqual(DEFAULT_DISPLAY);
  });
  test("offers 5s to 5min", () => {
    expect(AUTO_CLOSE_CHOICES.map(secondsLabel)).toEqual(["5s", "10s", "15s", "30s", "1min", "5min"]);
  });
});
