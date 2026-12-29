import { afterEach, beforeEach, expect, test } from "bun:test";
import { useState } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import ViewSwitch, { type BrowseView } from "../components/ViewSwitch";
import { followUnderlines } from "./slideUnderline";

const original = window.matchMedia;
const originalAnimate = HTMLElement.prototype.animate;
const originalRect = HTMLElement.prototype.getBoundingClientRect;
let runs: { from: string; pseudo?: string | null }[] = [];
let stop = () => {};

beforeEach(() => {
  runs = [];
  HTMLElement.prototype.animate = function (frames: Keyframe[], o: KeyframeAnimationOptions) {
    runs.push({ from: String(frames[0].transform), pseudo: o.pseudoElement });
    return {} as Animation;
  } as typeof originalAnimate;
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const i = [...(this.parentElement?.children ?? [])].indexOf(this);
    return new DOMRect(i * 40, 0, i === 2 ? 80 : 40, 24);
  };
  stop = followUnderlines();
});
afterEach(() => {
  stop();
  cleanup();
  window.matchMedia = original;
  HTMLElement.prototype.animate = originalAnimate;
  HTMLElement.prototype.getBoundingClientRect = originalRect;
});

function Harness() {
  const [view, setView] = useState<BrowseView>("list");
  return <ViewSwitch value={view} options={["list", "grid", "table"]} onChange={setView} />;
}
const frame = () => act(() => new Promise<void>((r) => requestAnimationFrame(() => r())));
const pick = async (i: number) => {
  fireEvent.click(screen.getAllByRole("button")[i]);
  await frame();
};
const withMotion = () => {
  window.matchMedia = ((q: string) => ({ matches: q.includes("no-preference"), media: q })) as typeof window.matchMedia;
};

test("the underline of the new choice starts where the old one was", async () => {
  withMotion();
  render(<Harness />);
  await pick(2);
  expect(runs).toEqual([{ from: "translate(-80px, 0px) scaleX(0.5)", pseudo: "::after" }]);
});

test("picking the choice already on moves nothing", async () => {
  withMotion();
  render(<Harness />);
  await pick(0);
  expect(runs).toEqual([]);
});

test("with less motion asked, the underline just changes place", async () => {
  render(<Harness />);
  await pick(2);
  expect(runs).toEqual([]);
});
