import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, test } from "bun:test";
import { useTold } from "./useTold";

describe("useTold", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("keeps the same spoken object reference when nothing is added or removed", () => {
    const { result } = renderHook(() => useTold());
    const initial = result.current.spoken;

    act(() => {
      result.current.tell(null, "");
    });
    expect(result.current.spoken).toBe(initial);

    act(() => {
      result.current.tell("faint:repo", "faint:repo", 100);
    });
    const afterAdd = result.current.spoken;
    expect(afterAdd).toEqual({ "faint:repo": 100 });

    act(() => {
      result.current.tell("faint:repo", "faint:repo", 200);
    });
    expect(result.current.spoken).toBe(afterAdd);

    act(() => {
      result.current.tell(null, "faint:repo", 300);
    });
    expect(result.current.spoken).toBe(afterAdd);
  });

  test("prunes stale non-tip keys when they leave present news", () => {
    const { result } = renderHook(() => useTold());

    act(() => {
      result.current.tell("faint:repo", "faint:repo", 100);
    });
    expect(result.current.spoken).toEqual({ "faint:repo": 100 });

    act(() => {
      result.current.tell(null, "", 200);
    });
    expect(result.current.spoken).toEqual({});
  });
});
