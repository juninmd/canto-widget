import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

const saved: { helper?: unknown }[] = [];
let pushed: ((e: { payload: unknown }) => void) | undefined;

mock.module("@tauri-apps/api/event", () => ({
  // Mocks are process-wide: other windows import `emit` from the same module.
  emit: () => Promise.resolve(),
  listen: (event: string, cb: (e: { payload: unknown }) => void) => {
    if (event === "strip-config") pushed = cb;
    return Promise.resolve(() => {});
  },
}));
let stored: Record<string, unknown> = { enabled: false, edge: "top", items: ["cpu", "event"] };
// When set, strip_config_set replies only once the test releases it.
let held: (() => void)[] | undefined;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: { config?: Record<string, unknown> }) => {
    if (cmd === "strip_monitors") return Promise.resolve(["DP-1", "HDMI-2"]);
    if (cmd === "strip_config_get") return Promise.resolve(stored);
    if (cmd === "strip_config_set") {
      saved.push(args!.config!);
      stored = args!.config!;
      const reply = stored;
      if (held) return new Promise((release) => held!.push(() => release(reply)));
      return Promise.resolve(stored);
    }
    return Promise.resolve(null);
  },
}));

const { default: StripSection } = await import("./StripSection");
const { HELPER } = await import("../canary/helper");

beforeEach(() => {
  saved.length = 0;
  held = undefined;
  stored = { enabled: false, edge: "top", items: ["cpu", "event"] };
});
afterEach(cleanup);

test("it is off by default and the options only appear once it is on", async () => {
  render(<StripSection onError={() => {}} />);
  const box = await screen.findByLabelText("mostrar o mini-dashboard na tela");
  expect((box as HTMLInputElement).checked).toBe(false);
  expect(screen.queryByLabelText("Memória")).toBeNull();
  await act(async () => fireEvent.click(box));
  expect(saved).toMatchObject([{ enabled: true, edge: "top", items: ["cpu", "event"] }]);
  expect(await screen.findByLabelText("Memória")).toBeTruthy();
});

test("switching an item on and the edge to the bottom is saved", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  render(<StripSection onError={() => {}} />);
  const memory = await screen.findByLabelText("Memória");
  await act(async () => fireEvent.click(memory));
  await act(async () => fireEvent.click(screen.getByRole("tab", { name: "Posição" })));
  await act(async () => fireEvent.click(screen.getByLabelText("base")));
  expect(saved).toMatchObject([
    { enabled: true, edge: "top", items: ["cpu", "memory"] },
    { enabled: true, edge: "bottom", items: ["cpu", "memory"] },
  ]);
});

test("with two monitors the user can pick one, and going back to the widget's own clears it", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  render(<StripSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => fireEvent.click(await screen.findByRole("tab", { name: "Posição" })));
  const pick = (await screen.findByLabelText("monitor")) as HTMLSelectElement;
  await act(async () => fireEvent.change(pick, { target: { value: "HDMI-2" } }));
  await act(async () => fireEvent.change(pick, { target: { value: "" } }));
  expect(saved).toMatchObject([
    { enabled: true, edge: "top", items: ["cpu"], monitor: "HDMI-2" },
    { enabled: true, edge: "top", items: ["cpu"], monitor: null },
  ]);
});

test("the arrows reorder, and the look options are saved with a live preview", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu", "event"], density: "comfortable", icons: true, labels: false, opacity: 100, charts: true };
  render(<StripSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "subir Próximo evento" })));
  expect((saved.at(-1) as { items: string[] }).items).toEqual(["event", "cpu"]);
  expect(document.querySelector("[data-strip-preview]")).toBeTruthy();
  await act(async () => fireEvent.click(screen.getByRole("tab", { name: "Aparência" })));
  await act(async () => fireEvent.click(screen.getByLabelText("todos os itens")));
  expect(saved.at(-1)).toMatchObject({ mode: "all" });
  await act(async () => fireEvent.click(screen.getByLabelText("compacto")));
  expect(saved.at(-1)).toMatchObject({ density: "compact" });
  await act(async () => fireEvent.click(screen.getByLabelText("vidro")));
  expect(saved.at(-1)).toMatchObject({ surface: "glass" });
  await act(async () => fireEvent.click(screen.getByLabelText("nomes na pílula")));
  expect(saved.at(-1)).toMatchObject({ labels: true });
  await act(async () => fireEvent.change(screen.getByLabelText("opacidade em repouso"), { target: { value: "60" } }));
  expect(saved.at(-1)).toMatchObject({ opacity: 60 });
  await act(async () => fireEvent.change(screen.getByLabelText("zoom"), { target: { value: "120" } }));
  expect(saved.at(-1)).toMatchObject({ scale: 120 });
});

test("position and behavior options are saved, and an older file gets the defaults", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  render(<StripSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => fireEvent.click(screen.getByRole("tab", { name: "Posição" })));
  await act(async () => fireEvent.click(screen.getByLabelText("direita")));
  expect(saved.at(-1)).toMatchObject({ align: "end", gap: 0, scale: 100 });
  await act(async () => fireEvent.change(screen.getByLabelText("distância da borda"), { target: { value: "16" } }));
  expect(saved.at(-1)).toMatchObject({ gap: 16 });
  await act(async () => fireEvent.click(screen.getByRole("tab", { name: "Comportamento" })));
  await act(async () => fireEvent.click(screen.getByLabelText("abrir os detalhes ao passar o mouse")));
  expect(saved.at(-1)).toMatchObject({ hover: false });
  await act(async () => fireEvent.click(screen.getByLabelText("5 s")));
  expect(saved.at(-1)).toMatchObject({ refresh: 5 });
});

test("a preset swaps the items and the look but keeps where the pill sits", async () => {
  stored = { enabled: true, edge: "bottom", items: ["cpu"], align: "end" };
  render(<StripSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "Minimalista" })));
  expect(saved.at(-1)).toMatchObject({ edge: "bottom", align: "end", items: ["clock", "event"], surface: "glass" });
});

test("two switches flipped before the first save replies both reach the next save", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  held = [];
  render(<StripSection onError={() => {}} />);
  await act(async () => {});
  await act(async () => fireEvent.click(screen.getByLabelText("Relógio")));
  await act(async () => fireEvent.click(screen.getByLabelText("Bateria")));
  // The second edit went out before the first reply came back, so it must carry both.
  expect(saved).toHaveLength(2);
  expect((saved.at(-1) as { items: string[] }).items.sort()).toEqual(["battery", "clock", "cpu"]);
  await act(async () => held!.forEach((release) => release()));
  await act(async () => {});
  expect((saved.at(-1) as { items: string[] }).items.sort()).toEqual(["battery", "clock", "cpu"]);
});

test("the switch follows a config saved elsewhere, like Ocultar on the pill", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  render(<StripSection onError={() => {}} />);
  const box = (await screen.findByLabelText("mostrar o mini-dashboard na tela")) as HTMLInputElement;
  expect(box.checked).toBe(true);
  await act(async () => pushed?.({ payload: { enabled: false, edge: "top", items: ["cpu"] } }));
  expect(box.checked).toBe(false);
});

test("the canary comes on, tells what each mood means and leaves the pill when switched off", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"] };
  const { container } = render(<StripSection onError={() => {}} />);
  const box = (await screen.findByLabelText("mostrar o canário")) as HTMLInputElement;
  expect(box.checked).toBe(true);
  expect(screen.getByText("a main quebrou")).toBeTruthy();
  expect(container.querySelectorAll("[data-strip-preview] .canto-canary")).toHaveLength(1);
  await act(async () => fireEvent.click(box));
  expect(saved.at(-1)).toMatchObject({ canary: false });
  expect(container.querySelectorAll(".canto-canary")).toHaveLength(0);
});

test("the bird takes a name, a voice and a switch per job, without losing the others", async () => {
  stored = { enabled: true, edge: "top", items: ["cpu"], helper: { ...HELPER, rain: false } };
  render(<StripSection onError={() => {}} />);
  const name = (await screen.findByLabelText("Nome")) as HTMLInputElement;
  fireEvent.change(name, { target: { value: " Pipoca " } });
  const before = saved.length;
  await act(async () => fireEvent.blur(name));
  expect(saved).toHaveLength(before + 1);
  expect(saved.at(-1)?.helper).toEqual({ ...HELPER, rain: false, name: "Pipoca" });
  await act(async () => fireEvent.click(screen.getByLabelText("Só muda a pose")));
  await act(async () => fireEvent.click(screen.getByLabelText("Fecha o dia com você")));
  expect(saved.at(-1)?.helper).toEqual({ ...HELPER, rain: false, name: "Pipoca", voice: "pose", close: false });
  expect(screen.queryByText("A partir das") === null).toBe(true);
});
