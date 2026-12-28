import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => {
    if (cmd === "drive_status") return Promise.resolve({ configured: true, embedded: true, connected: false, email: "" });
    if (cmd === "sync_get") return Promise.resolve(null);
    return Promise.resolve(null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({
  emit: () => Promise.resolve(),
  listen: () => Promise.resolve(() => {}),
}));

const { default: SettingsTab } = await import("./SettingsTab");
const { ToastProvider } = await import("../../lib/toast");

let shortcuts = 0;

async function mount(focus: "google" | null = null) {
  render(
    <ToastProvider>
      <SettingsTab
        onError={() => {}}
        hiddenTabs={[]}
        tabOrder={[]}
        onTabOrder={() => {}}
        onHiddenTabs={() => {}}
        layout="horizontal"
        onLayout={() => {}}
        pinned={false}
        onPinned={() => {}}
        reminderLead={5}
        onReminderLead={() => {}}
        onShowShortcuts={() => shortcuts++}
        focus={focus}
      />
    </ToastProvider>,
  );
  await act(async () => {});
}

const tab = (name: string) => screen.getByRole("tab", { name }) as HTMLButtonElement;
const selected = () => screen.getAllByRole("tab", { selected: true }).map((el) => el.textContent);

beforeEach(() => {
  shortcuts = 0;
  localStorage.removeItem("canto.settingsPlace");
});
afterEach(() => {
  cleanup();
  localStorage.removeItem("canto.settingsPlace");
});

test("settings come in six tabs, on the first one, and a short tab has no second row", async () => {
  await mount();
  const row = screen.getByRole("tablist", { name: "Seções dos ajustes" });
  expect(within(row).getAllByRole("tab").map((el) => el.textContent)).toEqual(["Visual", "Abas", "Avisos", "App", "Contas", "Cofre"]);
  expect(selected()).toEqual(["Visual"]);
  expect(screen.getAllByRole("tablist")).toHaveLength(1);
  expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Backup" })).toBeNull();
});

test("a long tab shows one page at a time and each tab keeps the page it was left on", async () => {
  await mount();
  fireEvent.click(tab("Avisos"));
  expect(selected()).toEqual(["Avisos", "Lembretes"]);
  fireEvent.click(tab("Pop-up"));
  expect(screen.getByRole("group", { name: "Aparência dos avisos" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Lembretes" })).toBeNull();
  fireEvent.click(tab("Cofre"));
  fireEvent.click(tab("Avisos"));
  expect(selected()).toEqual(["Avisos", "Pop-up"]);
});

test("the last tab and page are remembered for the next visit", async () => {
  await mount();
  fireEvent.click(tab("App"));
  fireEvent.click(tab("Janela"));
  cleanup();
  await mount();
  expect(selected()).toEqual(["App", "Janela"]);
});

test("the arrows move along the pages, wrapping, with one Tab stop", async () => {
  await mount();
  fireEvent.click(tab("App"));
  tab("Geral").focus();
  fireEvent.keyDown(tab("Geral"), { key: "ArrowLeft" });
  expect(selected()).toEqual(["App", "Mini-dashboard"]);
  expect(document.activeElement === tab("Mini-dashboard")).toBe(true);
  expect(tab("Geral").tabIndex).toBe(-1);
  fireEvent.keyDown(tab("Mini-dashboard"), { key: "ArrowRight" });
  expect(selected()).toEqual(["App", "Geral"]);
});

test("the app tab holds autostart under its own heading and a shortcuts button that opens the help", async () => {
  await mount();
  fireEvent.click(tab("App"));
  expect(screen.getByRole("group", { name: "Início automático" })).toBeTruthy();
  const row = screen.getByRole("group", { name: "Atalhos" });
  fireEvent.click(within(row).getByRole("button", { name: "ver todos os atalhos" }));
  expect(shortcuts).toBe(1);
});

test("search looks in every tab, says how many it found, and the path leads to the page", async () => {
  await mount();
  const box = screen.getByRole("searchbox", { name: "buscar ajuste" }) as HTMLInputElement;
  fireEvent.change(box, { target: { value: "senha" } });
  expect(screen.getByRole("group", { name: "Segurança" })).toBeTruthy();
  expect(screen.queryByRole("group", { name: "Tema" })).toBeNull();
  expect(screen.queryByRole("tab")).toBeNull();
  expect(box.closest("[data-settings-search]")!.querySelector("[role=status]")!.textContent).toMatch(/^\d+ ajustes? encontrados?$/);
  fireEvent.click(screen.getByRole("button", { name: "Cofre › Segurança" }));
  expect(box.value).toBe("");
  expect(selected()).toEqual(["Cofre", "Segurança"]);
});

test("the clipboard's pinned limit is found by 'fixados' or 'pinned'", async () => {
  await mount();
  for (const word of ["fixados", "pinned"]) {
    fireEvent.change(screen.getByRole("searchbox", { name: "buscar ajuste" }), { target: { value: word } });
    expect(screen.getByRole("button", { name: "Cofre › Históricos" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Histórico do clipboard" })).toBeTruthy();
    expect(screen.queryByRole("group", { name: "Tema" })).toBeNull();
  }
});

test("a search with no match says so in a live region, and clearing it brings the tabs back", async () => {
  await mount();
  const box = screen.getByRole("searchbox", { name: "buscar ajuste" });
  fireEvent.change(box, { target: { value: "zzzz" } });
  const live = box.closest("[data-settings-search]")!.querySelector("[role=status]")!;
  expect(live.textContent).toBe("nenhum ajuste encontrado para “zzzz”");
  fireEvent.change(box, { target: { value: "" } });
  expect(live.textContent).toBe("");
  expect(selected()).toEqual(["Visual"]);
  expect(screen.getByRole("group", { name: "Tema" })).toBeTruthy();
});

test("password, backup and sync sit under a 'Zona sensível' heading, one level below the page", async () => {
  await mount();
  fireEvent.click(tab("Cofre"));
  fireEvent.click(tab("Backup e pasta"));
  const zone = screen.getByRole("group", { name: "Zona sensível" });
  expect(within(zone).getByRole("heading", { level: 4, name: "Backup" })).toBeTruthy();
  expect(within(zone).getByRole("heading", { level: 4, name: "Pasta sincronizada" })).toBeTruthy();
  expect(screen.getByRole("heading", { level: 3, name: "Zona sensível" })).toBeTruthy();
});

test("the search field stays stuck to the top of the scroller with the tabs", async () => {
  await mount();
  const bar = document.querySelector("[data-settings-search]")!;
  expect(bar.className).toContain("sticky");
  expect(bar.className).toContain("top-0");
  expect(bar.contains(screen.getByLabelText("buscar ajuste"))).toBe(true);
  expect(bar.contains(tab("Visual"))).toBe(true);
  expect(bar.parentElement!.className).toContain("overflow-y-auto");
});

test("a 'configure' jump opens the section's tab and scrolls to it, without saving the place", async () => {
  const scrolled: string[] = [];
  const original = HTMLElement.prototype.scrollIntoView;
  HTMLElement.prototype.scrollIntoView = function (this: HTMLElement) {
    scrolled.push(this.getAttribute("data-settings-section") ?? "");
  };
  try {
    await mount("google");
    await act(async () => {
      await new Promise((r) => requestAnimationFrame(() => r(null)));
    });
    expect(selected()).toEqual(["Contas"]);
    expect(scrolled).toEqual(["google"]);
    expect(localStorage.getItem("canto.settingsPlace") === null).toBe(true);
  } finally {
    HTMLElement.prototype.scrollIntoView = original;
  }
});

test("a focus jump clears an active search filter so the target section is visible", async () => {
  const { rerender } = render(
    <ToastProvider>
      <SettingsTab
        onError={() => {}}
        hiddenTabs={[]}
        tabOrder={[]}
        onTabOrder={() => {}}
        onHiddenTabs={() => {}}
        layout="horizontal"
        onLayout={() => {}}
        pinned={false}
        onPinned={() => {}}
        reminderLead={5}
        onReminderLead={() => {}}
        onShowShortcuts={() => {}}
        focus={null}
      />
    </ToastProvider>,
  );
  await act(async () => {});
  const box = screen.getByRole("searchbox", { name: "buscar ajuste" }) as HTMLInputElement;
  fireEvent.change(box, { target: { value: "senha" } });
  expect(screen.queryByRole("group", { name: "Agenda do Google" })).toBeNull();

  rerender(
    <ToastProvider>
      <SettingsTab
        onError={() => {}}
        hiddenTabs={[]}
        tabOrder={[]}
        onTabOrder={() => {}}
        onHiddenTabs={() => {}}
        layout="horizontal"
        onLayout={() => {}}
        pinned={false}
        onPinned={() => {}}
        reminderLead={5}
        onReminderLead={() => {}}
        onShowShortcuts={() => {}}
        focus="google"
      />
    </ToastProvider>,
  );
  await act(async () => {});
  expect(box.value).toBe("");
  expect(screen.getByRole("group", { name: "Agenda do Google" })).toBeTruthy();
});
