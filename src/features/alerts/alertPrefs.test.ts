import { describe, expect, test } from "bun:test";
import { AUTO_CLOSE_CHOICES, DEFAULT_DISPLAY, parseDisplay, secondsLabel } from "./alertPrefs";

describe("parseDisplay", () => {
  test("nothing saved keeps one card per PR, horizontal, no auto close", () => {
    expect(parseDisplay(null)).toEqual(DEFAULT_DISPLAY);
    expect(DEFAULT_DISPLAY).toMatchObject({ style: "line", arrive: "meeting", mode: "card" });
    // A choice saved before the quiet styles existed moves to the line too.
    expect(parseDisplay(JSON.stringify({ mode: "stack", layout: "v" }))).toMatchObject({ style: "line", arrive: "meeting", mode: "stack" });
  });
  test("keeps a valid choice", () => {
    expect(parseDisplay(JSON.stringify({ style: "card", arrive: "none", mode: "stack", layout: "v", autoClose: true, seconds: 30, avatar: "right" }))).toEqual({
      style: "card",
      arrive: "none",
      mode: "stack",
      layout: "v",
      autoClose: true,
      seconds: 30,
      avatar: "right",
    });
    expect(parseDisplay(JSON.stringify({ avatar: "top" })).avatar).toBe("left");
  });
  test("rejects a time outside the offered list and broken JSON", () => {
    expect(parseDisplay(JSON.stringify({ seconds: 7 })).seconds).toBe(DEFAULT_DISPLAY.seconds);
    expect(parseDisplay("{nope")).toEqual(DEFAULT_DISPLAY);
    expect(parseDisplay(JSON.stringify({ style: "z", arrive: 3, mode: "x", layout: "y" }))).toEqual(DEFAULT_DISPLAY);
  });
  test("offers 5s to 5min", () => {
    expect(AUTO_CLOSE_CHOICES.map(secondsLabel)).toEqual(["5s", "10s", "15s", "30s", "1min", "5min"]);
  });
});
