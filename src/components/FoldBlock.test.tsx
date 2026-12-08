import { afterEach, beforeEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import FoldBlock from "./FoldBlock";

const Demo = () => (
  <>
    <FoldBlock tab="demo" id="a" title="Bloco A">
      <p>corpo a</p>
    </FoldBlock>
    <FoldBlock tab="demo" id="b" title="Bloco B">
      <p>corpo b</p>
    </FoldBlock>
  </>
);
const header = (name: string) => screen.getByRole("button", { name: new RegExp(name) });
const panel = (id: string) => document.getElementById(`fold-demo-${id}-panel`)!;
// A folded body slides shut and goes inert, so it keeps its state but leaves the tab order.
const folded = (id: string) => panel(id).hasAttribute("inert");

beforeEach(() => localStorage.clear());
afterEach(cleanup);

test("starts open, folds to its title on click and opens again on the next click", () => {
  render(<Demo />);
  expect(folded("a")).toBe(false);
  fireEvent.click(header("Bloco A"));
  expect(folded("a")).toBe(true);
  expect(header("Bloco A").getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(header("Bloco A"));
  expect(folded("a")).toBe(false);
});

test("sibling blocks of one tab keep their own folds, and both survive a remount", () => {
  render(<Demo />);
  fireEvent.click(header("Bloco A"));
  fireEvent.click(header("Bloco B"));
  cleanup();
  render(<Demo />);
  expect(folded("a")).toBe(true);
  expect(folded("b")).toBe(true);
  fireEvent.click(header("Bloco A"));
  cleanup();
  render(<Demo />);
  expect(folded("a")).toBe(false);
  expect(folded("b")).toBe(true);
});

test("a corrupt saved value leaves everything open", () => {
  localStorage.setItem("canto.fold.demo", "{nope");
  render(<Demo />);
  expect(folded("a")).toBe(false);
});

test("a summary shows beside the title only while the block is folded", () => {
  render(
    <FoldBlock tab="demo" id="s" title="Titulo" summary="resumo curto">
      <p>corpo</p>
    </FoldBlock>,
  );
  expect(screen.queryByText("resumo curto") === null).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: /Titulo/ }));
  expect(screen.getByText("resumo curto")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Titulo/ }));
  expect(screen.queryByText("resumo curto") === null).toBe(true);
});

test("the body slides: it stays mounted, goes invisible and inert when folded", () => {
  render(<Demo />);
  fireEvent.click(header("Bloco A"));
  expect(panel("a").className).toContain("grid-rows-[0fr]");
  expect(panel("a").textContent).toBe("corpo a");
  fireEvent.click(header("Bloco A"));
  expect(panel("a").className).toContain("grid-rows-[1fr]");
});
