import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { useDragScroll } from "./useDragScroll";

function Bar({ onPick }: { onPick: (k: string) => void }) {
  const row = useRef<HTMLDivElement>(null);
  useDragScroll(row);
  return (
    <div ref={row} data-testid="bar">
      <button type="button" onClick={() => onPick("a")}>A</button>
      <button type="button" onClick={() => onPick("b")}>B</button>
    </div>
  );
}

function pointer(target: EventTarget, type: string, clientX: number) {
  const e = new MouseEvent(type, { bubbles: true, button: 0, clientX });
  Object.defineProperty(e, "pointerType", { value: "mouse" });
  target.dispatchEvent(e);
}

const nextTick = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(cleanup);

test("a drag released outside the row does not swallow the next tab click", async () => {
  const picked: string[] = [];
  render(<Bar onPick={(k) => picked.push(k)} />);
  pointer(screen.getByTestId("bar"), "pointerdown", 100);
  pointer(document.body, "pointermove", 110);
  pointer(document.body, "pointerup", 110);
  await nextTick();
  fireEvent.click(screen.getByText("B"));
  expect(picked).toEqual(["b"]);
});

test("the click that ends a drag inside the row does not pick the tab under the pointer", () => {
  const picked: string[] = [];
  render(<Bar onPick={(k) => picked.push(k)} />);
  const bar = screen.getByTestId("bar");
  pointer(bar, "pointerdown", 100);
  pointer(document.body, "pointermove", 110);
  pointer(document.body, "pointerup", 110);
  fireEvent.click(screen.getByText("A"));
  expect(picked).toEqual([]);
});
