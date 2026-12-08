import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import Accordion from "./Accordion";

function Demo() {
  const [open, setOpen] = useState(false);
  return (
    <Accordion id="demo" open={open} onToggle={() => setOpen(!open)} title="Titulo">
      <p>corpo</p>
    </Accordion>
  );
}

afterEach(cleanup);

const header = () => screen.getByRole("button", { name: /Titulo/ });

test("opens and closes on click, and keeps the body mounted", () => {
  render(<Demo />);
  expect(header().getAttribute("aria-expanded")).toBe("false");
  expect(document.getElementById("demo-panel")?.hidden).toBe(true);
  fireEvent.click(header());
  expect(header().getAttribute("aria-expanded")).toBe("true");
  expect(document.getElementById("demo-panel")?.hidden).toBe(false);
  fireEvent.click(header());
  expect(header().getAttribute("aria-expanded")).toBe("false");
  expect(document.getElementById("demo-panel")?.textContent).toBe("corpo");
});

test("hovering never opens it", () => {
  render(<Demo />);
  for (const type of ["pointerEnter", "pointerOver", "mouseEnter", "mouseOver"] as const) fireEvent[type](header());
  expect(header().getAttribute("aria-expanded")).toBe("false");
});
