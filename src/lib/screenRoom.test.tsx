import { afterEach, expect, mock, test } from "bun:test";
import { act, cleanup, render } from "@testing-library/react";

type Room = [number, number] | null;
const listeners = new Map<string, (e: { payload: Room }) => void>();
mock.module("@tauri-apps/api/event", () => ({
  emit: () => Promise.resolve(),
  listen: (event: string, run: (e: { payload: Room }) => void) => {
    listeners.set(event, run);
    return Promise.resolve(() => void listeners.delete(event));
  },
}));

const { maxSize, useScreenRoom } = await import("./screenRoom");

const real = { width: window.screen.availWidth, height: window.screen.availHeight };
const setScreen = (width: number, height: number) => {
  Object.defineProperty(window.screen, "availWidth", { configurable: true, value: width });
  Object.defineProperty(window.screen, "availHeight", { configurable: true, value: height });
};

afterEach(() => {
  cleanup();
  setScreen(real.width, real.height);
});

test("a small window follows the screen it is on, also after it moves to another monitor", () => {
  setScreen(3440, 1400);
  const Probe = () => {
    const { width, height } = useScreenRoom();
    return <p>{`${width}x${height}`}</p>;
  };
  const { container } = render(<Probe />);
  expect(container.textContent).toBe("3440x1400");
  setScreen(800, 560);
  act(() => void window.dispatchEvent(new Event("resize")));
  expect(container.textContent).toBe("800x560");
  // Back on the big one the window keeps its size, so only the shell can tell.
  setScreen(3440, 1400);
  act(() => listeners.get("canto://screens")?.({ payload: null }));
  expect(container.textContent).toBe("3440x1400");
  // WebKitGTK never learns of the change: what the shell measured counts.
  act(() => listeners.get("canto://screens")?.({ payload: [1024, 560] }));
  expect(container.textContent).toBe("1024x560");
  act(() => listeners.get("canto://screens")?.({ payload: null }));
});

test("what a list may take is counted in the px of its own zoom and never collapses it", () => {
  expect(maxSize(560, 64)).toBe(496);
  // At 150% each px of the page takes one and a half of the screen.
  expect(maxSize(560, 64, 150)).toBe(309);
  expect(maxSize(100, 64)).toBe(120);
  expect(maxSize(0, 64)).toBe(undefined);
});
