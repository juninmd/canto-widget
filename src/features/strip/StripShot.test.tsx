import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const calls: string[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    return Promise.resolve(null);
  },
}));
const { ShotThumb } = await import("./StripShot");

beforeEach(() => (calls.length = 0));
afterEach(cleanup);

async function thumb() {
  render(<ShotThumb shot={{ id: "ab12", width: 1600, height: 900 }} privacy={false} />);
  await act(async () => {});
  calls.length = 0;
  return screen.getByRole("button");
}

test("a hand that trembles while clicking opens the image instead of dragging it", async () => {
  const el = await thumb();
  fireEvent.pointerDown(el, { button: 0, buttons: 1, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(el, { buttons: 1, clientX: 11, clientY: 11 });
  fireEvent.pointerUp(el);
  fireEvent.click(el);
  expect(calls).toEqual(["clip_fresh_open"]);
});

test("after a drag the system ended, the next press drags again although the page never hears it", async () => {
  const el = await thumb();
  fireEvent.pointerDown(el, { button: 0, buttons: 1, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(el, { buttons: 1, clientX: 60, clientY: 60 });
  fireEvent.pointerMove(el, { buttons: 0, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(el, { buttons: 1, clientX: 12, clientY: 10 });
  fireEvent.pointerMove(el, { buttons: 1, clientX: 60, clientY: 60 });
  expect(calls).toEqual(["clip_drag", "clip_drag"]);
});

test("a button held since elsewhere only passes over the image", async () => {
  const el = await thumb();
  fireEvent.pointerMove(el, { buttons: 1, clientX: 10, clientY: 10 });
  fireEvent.pointerMove(el, { buttons: 1, clientX: 60, clientY: 60 });
  expect(calls).toEqual([]);
});
