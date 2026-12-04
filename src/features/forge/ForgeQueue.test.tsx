import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ForgeItem } from "../../lib/api";
import ForgeQueue from "./ForgeQueue";

const item = (n: number): ForgeItem => ({ repo: "o/r", number: n, reference: `o/r#${n}`, title: `PR ${n}`, url: `https://example.com/pr/${n}`, created_at: "", updated_at: "", comments: 0, is_pr: true, draft: false, author: "ana" });

// Mirrors ForgeBoard: renderItem dereferences the item, so a stale index crashes here.
const renderItem = (it: ForgeItem) => <li>{it.url}</li>;

afterEach(cleanup);

test("pressing J on an empty queue does not break the queue once items arrive", () => {
  const { rerender } = render(<ForgeQueue items={[]} renderItem={renderItem} />);
  fireEvent.keyDown(document, { key: "j" });
  expect(() => rerender(<ForgeQueue items={[item(1), item(2)]} renderItem={renderItem} />)).not.toThrow();
  expect(screen.getByText("https://example.com/pr/1")).toBeDefined();
});
