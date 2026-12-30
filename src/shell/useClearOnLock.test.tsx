import { describe, expect, mock, test } from "bun:test";
import { act } from "react";
import { renderHook } from "@testing-library/react";

const calls: string[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    calls.push(cmd);
    if (cmd === "tasks_for_day") return Promise.resolve([{ id: "a", title: "fechar o PR", done: true, day: "2026-12-14", created_at: 0, updated_at: 0 }]);
    return Promise.reject(new Error("not connected"));
  },
}));

const { readPicked, savePicked } = await import("../features/agenda/agendaPicked");
const { clearForgeCache } = await import("../features/forge/forgeCache");
const { useClearOnLock } = await import("./useClearOnLock");
const { useBrief } = await import("../features/brief/useBrief");
const { cachedPage, rememberPage } = await import("../features/google/driveCache");

const DAY = "2026-12-14";

async function settle() {
  for (let i = 0; i < 5; i++) await act(async () => {});
}

describe("useClearOnLock", () => {
  test("forgets the picked day when the vault locks, keeps it while unlocked", () => {
    clearForgeCache();
    savePicked("2026-10-20");
    const { rerender } = renderHook(({ unlocked }) => useClearOnLock(unlocked), { initialProps: { unlocked: true } });
    expect(readPicked()).toBe("2026-10-20");
    rerender({ unlocked: false });
    expect(readPicked()).toBeNull();
  });

  test("clears the private brief and Drive caches on lock, so the next unlock asks again", async () => {
    calls.length = 0;
    rememberPage("drive-key", { files: [], next: "" }, 1000);
    const { rerender } = renderHook(
      ({ unlocked }) => {
        useClearOnLock(unlocked);
        return useBrief(DAY, unlocked);
      },
      { initialProps: { unlocked: true } },
    );
    await settle();
    const first = calls.filter((c) => c === "tasks_for_day").length;
    expect(first).toBeGreaterThan(0);

    rerender({ unlocked: false });
    await settle();
    expect(cachedPage("drive-key", 1000)).toBeNull();

    const beforeUnlock = calls.filter((c) => c === "tasks_for_day").length;
    rerender({ unlocked: true });
    await settle();
    expect(calls.filter((c) => c === "tasks_for_day").length).toBeGreaterThan(beforeUnlock);
  });
});
