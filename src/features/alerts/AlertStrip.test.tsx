import { afterEach, expect, mock, test } from "bun:test";
import { cleanup, fireEvent, render } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import AlertStrip from "./AlertStrip";

const base = { end: "", all_day: false, location: "", meet: "", start: "" };
const pr = (n: number): AgendaItem => ({ ...base, id: `pr:ci:acme/atlas#${n}`, title: `PR ${n}`, link: "", tag: "ci" });
const items = [pr(1), pr(2)];
const nextTask = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);

test("a mouse drag released outside the strip does not swallow the next card click", async () => {
  const onSelect = mock((_id: string) => {});
  render(<AlertStrip items={items} selected={items[0].id} onSelect={onSelect} />);
  const row = document.querySelector<HTMLElement>('[role="group"]')!;
  const card = row.querySelector<HTMLElement>(`[data-id="${items[1].id}"]`)!;

  // happy-dom does not redirect a captured pointer's release to the row, so model the browser here.
  let captured = false;
  row.setPointerCapture = () => {
    captured = true;
  };

  fireEvent.pointerDown(card, { pointerType: "mouse", clientX: 100 });
  fireEvent.pointerMove(card, { pointerType: "mouse", clientX: 140 });
  fireEvent.pointerUp(captured ? row : document.body, { pointerType: "mouse", clientX: 140 });
  await nextTask(); // the next click is a separate gesture, after the release has settled
  fireEvent.click(card);

  expect(onSelect.mock.calls.map(([id]) => id)).toEqual([items[1].id]);
});

test("the click that follows a drag released inside the strip is still swallowed", () => {
  const onSelect = mock((_id: string) => {});
  render(<AlertStrip items={items} selected={items[0].id} onSelect={onSelect} />);
  const card = document.querySelector<HTMLElement>(`[data-id="${items[1].id}"]`)!;

  fireEvent.pointerDown(card, { pointerType: "mouse", clientX: 100 });
  fireEvent.pointerMove(card, { pointerType: "mouse", clientX: 140 });
  fireEvent.pointerUp(card, { pointerType: "mouse", clientX: 140 });
  fireEvent.click(card);

  expect(onSelect.mock.calls.length).toBe(0);
});
