import { afterEach, expect, test } from "bun:test";
import { StrictMode, useRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { EXIT_MS } from "./motion";
import { useLeaveGhost } from "./leaveGhost";

const original = window.matchMedia;
const originalAnimate = HTMLElement.prototype.animate;
function withMotion() {
  window.matchMedia = ((q: string) => ({ matches: q.includes("no-preference"), media: q })) as typeof window.matchMedia;
  HTMLElement.prototype.animate = (() => ({})) as unknown as typeof originalAnimate;
}
afterEach(() => {
  cleanup();
  window.matchMedia = original;
  HTMLElement.prototype.animate = originalAnimate;
});

function Menu({ open }: { open: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  useLeaveGhost(open, root, '[role="menu"]');
  return (
    <div ref={root} data-root>
      {open && (
        <div role="menu" id="m">
          <button id="b">apagar</button>
        </div>
      )}
    </div>
  );
}
const tick = (ms = 0) => act(() => new Promise((r) => setTimeout(r, ms)));
const ghosts = () => document.querySelectorAll(".canto-fantasma").length;

test("a closed menu leaves an inert copy that nothing can find or reach, and it goes away", async () => {
  withMotion();
  const { rerender } = render(<Menu open />);
  rerender(<Menu open={false} />);
  await tick();
  const ghost = document.querySelector<HTMLElement>(".canto-fantasma")!;
  expect(ghost.getAttribute("aria-hidden")).toBe("true");
  expect(ghost.inert).toBe(true);
  expect(document.querySelectorAll('[role="menu"], #m, #b').length).toBe(0);
  await tick(EXIT_MS + 30);
  expect(ghosts()).toBe(0);
});

test("with less motion asked, a closed menu is just gone", async () => {
  const { rerender } = render(<Menu open />);
  rerender(<Menu open={false} />);
  await tick();
  expect(ghosts()).toBe(0);
});

test("StrictMode's rehearsal of the unmount paints no copy over an open menu", async () => {
  withMotion();
  render(
    <StrictMode>
      <Menu open />
    </StrictMode>,
  );
  await tick();
  expect(ghosts()).toBe(0);
});

test("leaving the whole screen behind leaves no copy: its parent is gone too", async () => {
  withMotion();
  const { unmount } = render(<Menu open />);
  unmount();
  await tick();
  expect(ghosts()).toBe(0);
});
