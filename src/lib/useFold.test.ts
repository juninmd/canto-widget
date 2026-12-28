import { afterEach, beforeEach, expect, test } from "bun:test";
import { act, renderHook } from "@testing-library/react";
import { openFold, useFold } from "./useFold";

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem("canto.language", "pt-BR");
});
afterEach(() => {
  localStorage.clear();
  localStorage.setItem("canto.language", "pt-BR");
});

test("openFold removes one id and keeps the sibling folded blocks", () => {
  localStorage.setItem("canto.fold.demo", JSON.stringify(["a", "b", "c"]));
  localStorage.setItem("canto.fold.other", JSON.stringify(["b"]));
  openFold("demo", "b");
  expect(JSON.parse(localStorage.getItem("canto.fold.demo")!)).toEqual(["a", "c"]);
  expect(JSON.parse(localStorage.getItem("canto.fold.other")!)).toEqual(["b"]);
});

test("openFold re-opens a mounted block in the same window", () => {
  localStorage.setItem("canto.fold.demo", JSON.stringify(["a", "b"]));
  const a = renderHook(() => useFold("demo", "a"));
  const b = renderHook(() => useFold("demo", "b"));
  expect(a.result.current[0]).toBe(false);
  expect(b.result.current[0]).toBe(false);
  act(() => openFold("demo", "a"));
  expect(a.result.current[0]).toBe(true);
  expect(b.result.current[0]).toBe(false);
  a.unmount();
  b.unmount();
});

test("toggle still folds and unfolds a block", () => {
  const hook = renderHook(() => useFold("demo", "a"));
  expect(hook.result.current[0]).toBe(true);
  act(() => hook.result.current[1]());
  expect(hook.result.current[0]).toBe(false);
  expect(JSON.parse(localStorage.getItem("canto.fold.demo")!)).toEqual(["a"]);
  act(() => hook.result.current[1]());
  expect(hook.result.current[0]).toBe(true);
  expect(JSON.parse(localStorage.getItem("canto.fold.demo")!)).toEqual([]);
  hook.unmount();
});

test("bad saved JSON leaves the block open and openFold writes a clean list", () => {
  localStorage.setItem("canto.fold.demo", "{nope");
  const hook = renderHook(() => useFold("demo", "a"));
  expect(hook.result.current[0]).toBe(true);
  act(() => openFold("demo", "a"));
  expect(JSON.parse(localStorage.getItem("canto.fold.demo")!)).toEqual([]);
  hook.unmount();
});

test("blocked storage still re-opens the block in this window", () => {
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
    const hook = renderHook(() => useFold("demo", "a"));
    expect(hook.result.current[0]).toBe(true);
    act(() => openFold("demo", "a"));
    expect(hook.result.current[0]).toBe(true);
    act(() => hook.result.current[1]());
    expect(hook.result.current[0]).toBe(false);
    hook.unmount();
  } finally {
    Object.defineProperty(globalThis, "localStorage", real);
  }
});
