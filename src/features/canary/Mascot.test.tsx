import { afterEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, render } from "@testing-library/react";

let answer: () => Promise<unknown>;
mock.module("@tauri-apps/api/core", () => ({ invoke: (cmd: string) => (cmd === "strip_config_get" ? answer() : Promise.resolve(null)) }));
mock.module("@tauri-apps/api/event", () => ({ emit: () => Promise.resolve(), listen: () => Promise.resolve(() => {}) }));

const { default: Mascot, MascotIcon } = await import("./Mascot");
afterEach(cleanup);

async function shown(config: () => Promise<unknown>) {
  answer = config;
  const { container } = render(<><Mascot mood="sleep" says="mascot.locked" /><MascotIcon mood="helmet"><i>ícone</i></MascotIcon></>);
  const before = container.querySelectorAll(".canto-canary").length;
  await act(async () => {});
  return { before, birds: container.querySelectorAll(".canto-canary").length, text: container.textContent };
}

test("it goes by the chosen name, and by the first one where the pill does not exist", async () => {
  expect(await shown(() => Promise.resolve({ canary: true, helper: { name: "Pipoca" } }))).toEqual({ before: 0, birds: 2, text: "Pipoca acorda quando você entrar" });
  cleanup();
  expect((await shown(() => Promise.reject("sem pílula"))).text).toBe("Tori acorda quando você entrar");
});

test("switched off it leaves the app too, and the icon comes back", async () => {
  expect(await shown(() => Promise.resolve({ canary: false }))).toEqual({ before: 0, birds: 0, text: "ícone" });
});
