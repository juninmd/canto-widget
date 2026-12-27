import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, renderHook } from "@testing-library/react";

let fire = () => {};
let off = 0;
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: () => void) => {
    if (event === "canto://calendars") fire = cb;
    return Promise.resolve(() => void off++);
  },
}));
const { useCalendarsChanged } = await import("./useCalendarsChanged");
afterEach(cleanup);

test("a calendar read in the background reloads the agenda, until the screen closes", async () => {
  let loads = 0;
  const { unmount } = renderHook(() => useCalendarsChanged(() => void loads++, true));
  await act(async () => {});
  act(() => fire());
  expect(loads).toBe(1);
  unmount();
  await act(async () => {});
  expect(off).toBe(1);
});
