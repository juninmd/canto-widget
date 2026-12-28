import { expect, test } from "bun:test";
import { createPillDrag, DRAG_SLOP } from "./stripDrag";

function setup() {
  const calls: [number, boolean][] = [];
  const drag = createPillDrag((grab: number, commit) => {
    calls.push([grab, commit]);
    return Promise.resolve();
  });
  return { drag, calls };
}

test("a press that barely moves stays a click", () => {
  const { drag, calls } = setup();
  drag.down(100, 20, 10);
  expect(drag.move(100 + DRAG_SLOP - 1, 20)).toBe(false);
  drag.up();
  expect(calls).toEqual([]);
  expect(drag.moved()).toBe(false);
});

test("a drag follows with the grab point and saves on the drop, then swallows one click", async () => {
  const { drag, calls } = setup();
  drag.down(100, 20, 10);
  expect(drag.move(100, 60)).toBe(true);
  await new Promise((r) => setTimeout(r));
  drag.up();
  expect(calls).toEqual([[10, false], [10, true]]);
  expect(drag.moved()).toBe(true);
  expect(drag.moved()).toBe(false);
});

test("the drop waits for the move on its way, so an older place never wins", async () => {
  const calls: boolean[] = [];
  let arrive = () => {};
  const drag = createPillDrag((_: number, commit) => {
    calls.push(commit);
    return new Promise<void>((r) => (arrive = r));
  });
  drag.down(100, 20, 10);
  drag.move(100, 60);
  drag.up();
  expect(calls).toEqual([false]);
  arrive();
  await new Promise((r) => setTimeout(r));
  expect(calls).toEqual([false, true]);
});

test("moves without a press do nothing", () => {
  const { drag, calls } = setup();
  expect(drag.move(500, 0)).toBe(false);
  drag.up();
  expect(calls).toEqual([]);
});
