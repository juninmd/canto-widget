import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

let strip: Record<string, unknown> = {};
let refuse = false;
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: { config?: Record<string, unknown> }) => {
    if (cmd === "strip_config_get") return Promise.resolve(strip);
    if (cmd !== "strip_config_set") return Promise.resolve(null);
    if (refuse) return Promise.reject("disco cheio");
    strip = args!.config!;
    heard?.({ payload: strip });
    return Promise.resolve(strip);
  },
}));
let heard: ((e: { payload: unknown }) => void) | undefined;
mock.module("@tauri-apps/api/event", () => ({
  listen: (event: string, cb: typeof heard) => {
    if (event === "strip-config") heard = cb;
    return Promise.resolve(() => {});
  },
  emit: () => Promise.resolve(),
}));

const { default: AlertDisplaySection } = await import("./AlertDisplaySection");
const { loadDisplay, saveDisplay } = await import("./alertPrefs");

const radio = (name: string | RegExp) => screen.getByRole("radio", { name });
const press = async (el: HTMLElement) => act(async () => void fireEvent.click(el));

beforeEach(() => {
  localStorage.clear();
  strip = { enabled: true, edge: "top", items: ["clock"] };
  refuse = false;
});
afterEach(() => {
  cleanup();
  localStorage.clear();
});

test("a line is the default, only meetings arrive open, and both can change", async () => {
  render(<AlertDisplaySection />);
  expect(radio(/^Linha/).getAttribute("aria-checked")).toBe("true");
  expect(radio("Só reunião").getAttribute("aria-checked")).toBe("true");
  await press(radio(/^Ícone na borda/));
  await press(radio("Reunião e falha grave"));
  expect(loadDisplay()).toMatchObject({ style: "edge", arrive: "severe" });
});

test("choosing the mini-dashboard moves the alerts there, and leaving it brings them back", async () => {
  render(<AlertDisplaySection />);
  await press(radio(/^No mini-dashboard/));
  expect(strip).toMatchObject({ alerts: true, enabled: true, items: ["clock"] });
  await press(radio(/^Linha/));
  expect(strip).toMatchObject({ alerts: false });
  expect(loadDisplay().style).toBe("line");
});

test("with the mini-dashboard off it says where the alerts go and offers to turn it on", async () => {
  strip = { ...strip, enabled: false };
  render(<AlertDisplaySection />);
  await press(radio(/^No mini-dashboard/));
  await press(screen.getByRole("button", { name: "Ligar o mini-dashboard" }));
  expect(strip).toMatchObject({ enabled: true, alerts: true });
  expect(screen.queryByRole("note") === null).toBe(true);
});

test("a pill that could not be told keeps the old choice and says why", async () => {
  refuse = true;
  render(<AlertDisplaySection />);
  await press(radio(/^No mini-dashboard/));
  expect(loadDisplay().style).toBe("line");
  expect(document.body.textContent).toContain("disco cheio");
});

test("the full card keeps one card per PR as its default and every choice is stored for the pop-up window", async () => {
  render(<AlertDisplaySection />);
  expect(screen.queryByRole("radio", { name: /Pilha com limite/ }) === null).toBe(true);
  await press(radio(/^Cartão completo/));
  expect(screen.queryByRole("radio", { name: "Só reunião" }) === null).toBe(true);
  expect(screen.getByRole("radio", { name: /Um cartão por PR/ }).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(screen.getByRole("radio", { name: /Pilha com limite/ }));
  fireEvent.click(screen.getByRole("radio", { name: "Vertical" }));
  expect(loadDisplay()).toMatchObject({ mode: "stack", layout: "v", autoClose: false });
});

test("the time choices only work once auto close is on, and offer 5s to 5min", () => {
  render(<AlertDisplaySection />);
  const times = screen.getAllByRole("radio").filter((r) => /^\d+(s|min)$/.test(r.textContent ?? ""));
  expect(times.map((r) => r.textContent)).toEqual(["5s", "10s", "15s", "30s", "1min", "5min"]);
  expect(times.every((r) => (r as HTMLButtonElement).disabled)).toBe(true);
  fireEvent.click(screen.getByLabelText("Fechar avisos sozinhos"));
  fireEvent.click(screen.getByRole("radio", { name: "1min" }));
  expect(loadDisplay()).toMatchObject({ autoClose: true, seconds: 60 });
});

test("the photo of the author starts on the left and can move or leave", () => {
  render(<AlertDisplaySection />);
  const group = within(screen.getByRole("radiogroup", { name: "Foto do autor do PR" }));
  expect(group.getByRole("radio", { name: "À esquerda" }).getAttribute("aria-checked")).toBe("true");
  fireEvent.click(group.getByRole("radio", { name: "À direita" }));
  expect(loadDisplay().avatar).toBe("right");
  fireEvent.click(group.getByRole("radio", { name: "Não mostrar" }));
  expect(loadDisplay().avatar).toBe("none");
});

test("external alert display updates reflect immediately in the section", () => {
  render(<AlertDisplaySection />);
  act(() => {
    saveDisplay({ style: "card", arrive: "none", mode: "stack", layout: "v", autoClose: true, seconds: 30, avatar: "right" });
  });
  expect(screen.getByRole("radio", { name: /Pilha com limite/ }).getAttribute("aria-checked")).toBe("true");
  expect((screen.getByLabelText("Fechar avisos sozinhos") as HTMLInputElement).checked).toBe(true);
});
