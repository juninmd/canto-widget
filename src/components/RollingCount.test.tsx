import { afterEach, expect, test } from "bun:test";
import { cleanup, render } from "@testing-library/react";
import RollingCount from "./RollingCount";

afterEach(cleanup);

test("a count stays still when it first shows and rolls towards the change after that", () => {
  const { container, rerender } = render(<RollingCount value={3} />);
  const count = () => container.querySelector("span")!;
  expect(count().className).not.toContain("canto-rola");
  rerender(<RollingCount value={3} />);
  expect(count().dataset.rolled).toBeUndefined();
  rerender(<RollingCount value={4} />);
  expect([count().textContent, count().dataset.rolled]).toEqual(["4", "up"]);
  expect(count().className).toContain("canto-rola");
  rerender(<RollingCount value={0} />);
  expect([count().textContent, count().dataset.rolled]).toEqual(["0", "down"]);
});
