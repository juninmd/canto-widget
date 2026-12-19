import { afterEach, expect, test } from "bun:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useStoredChoice } from "./useStoredChoice";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const OPTIONS = ["a", "b", "c"] as const;
type Option = (typeof OPTIONS)[number];

function Harness({ storageKey = "test.choice", seed }: { storageKey?: string; seed?: Option }) {
  const [value, setValue] = useStoredChoice<Option>(storageKey, OPTIONS, "a", seed);
  return (
    <button type="button" onClick={() => setValue(value === "a" ? "b" : value === "b" ? "c" : "a")}>
      {value}
    </button>
  );
}

test("starts from the saved valid choice and persists a new one", () => {
  localStorage.setItem("test.choice", "c");
  render(<Harness />);
  const button = screen.getByRole("button");
  expect(button.textContent).toBe("c");
  fireEvent.click(button);
  expect(button.textContent).toBe("a");
  expect(localStorage.getItem("test.choice")).toBe("a");
});

test("ignores an unknown saved value and falls back", () => {
  localStorage.setItem("test.choice", "z");
  render(<Harness />);
  expect(screen.getByRole("button").textContent).toBe("a");
});

test("a seed wins over both storage and the fallback", () => {
  localStorage.setItem("test.choice", "c");
  render(<Harness seed="b" />);
  expect(screen.getByRole("button").textContent).toBe("b");
});

test("works when storage refuses reads and writes", () => {
  const real = Object.getOwnPropertyDescriptor(globalThis, "localStorage")!;
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    },
  });
  try {
    render(<Harness />);
    const button = screen.getByRole("button");
    expect(button.textContent).toBe("a");
    fireEvent.click(button);
    expect(button.textContent).toBe("b");
  } finally {
    Object.defineProperty(globalThis, "localStorage", real);
  }
});
