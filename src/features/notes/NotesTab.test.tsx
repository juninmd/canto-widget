import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

type Call = { cmd: string; args?: Record<string, unknown> };
const calls: Call[] = [];
let notes: unknown[] = [];
let search: ((args: Record<string, unknown>) => Promise<unknown>) | null = null;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "notes_search" && search) return search(args ?? {});
    if (cmd === "notes_search") {
      const limit = (args?.limit as number) ?? notes.length;
      return Promise.resolve({ total: notes.length, items: notes.slice(0, limit) });
    }
    if (cmd === "note_pin") return Promise.resolve(true);
    if (cmd === "note_save") return Promise.resolve({ id: "n9", title: String(args?.title), body: String(args?.body), tags: args?.tags ?? [], created_at: 2, updated_at: 2 });
    if (cmd === "note_export_md") return Promise.resolve("C:\\fake\\wifi.md");
    if (cmd === "note_image_get") return Promise.resolve(`data:image/png;base64,${args?.id === "ab12" ? "QUI=" : "Q0Q="}`);
    return Promise.resolve(null);
  },
}));

const { default: NotesTab } = await import("./NotesTab");
const { ToastProvider } = await import("../../lib/toast");

async function openEditor() {
  render(
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={false} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
  // The list search is debounced 150ms; let it settle inside act so the editor opens with no pending update.
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "novo card" }));
  });
  return await screen.findByPlaceholderText("título");
}

beforeEach(() => {
  calls.length = 0;
  notes = [];
  search = null;
});

afterEach(cleanup);

test("Ctrl+Enter saves the card without going through the button", async () => {
  const title = await openEditor();
  await act(async () => {
    fireEvent.change(title, { target: { value: "ideia solta" } });
    fireEvent.keyDown(title, { key: "Enter", ctrlKey: true });
    await Promise.resolve();
  });

  const saved = calls.find((c) => c.cmd === "note_save");
  expect(saved?.args?.title).toBe("ideia solta");
});

test("saving tells the person the note was saved instead of closing in silence", async () => {
  const title = await openEditor();
  await act(async () => {
    fireEvent.change(title, { target: { value: "ideia solta" } });
    fireEvent.keyDown(title, { key: "Enter", ctrlKey: true });
    await new Promise((ready) => setTimeout(ready, 0));
  });

  expect(screen.getAllByRole("status").some((s) => s.textContent === '"ideia solta" salva')).toBe(true);
});

test("Enter alone does not save", async () => {
  const title = await openEditor();
  await act(async () => {
    fireEvent.change(title, { target: { value: "ideia solta" } });
    fireEvent.keyDown(title, { key: "Enter" });
    await Promise.resolve();
  });

  expect(calls.some((c) => c.cmd === "note_save")).toBe(false);
});

test("Esc cancels the editor and, once confirmed, discards the draft", async () => {
  const title = await openEditor();
  await act(async () => {
    fireEvent.change(title, { target: { value: "nao quero isto" } });
    fireEvent.keyDown(title, { key: "Escape" });
    await Promise.resolve();
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "descartar" }));
  });

  expect(calls.some((c) => c.cmd === "note_save")).toBe(false);
  // Back to the list, and reopening the editor brings a clean field.
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "novo card" }));
  });
  expect((screen.getByPlaceholderText("título") as HTMLInputElement).value).toBe("");
});

test("a new global-search jump re-seeds the already-open notes search, even with the same query", async () => {
  const tab = (seq: number, q: string) => (
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={false} initialQuery={q} querySeq={seq} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>
  );
  const view = render(tab(1, "wifi"));
  const search = screen.getByLabelText("buscar notas") as HTMLInputElement;
  expect(search.value).toBe("wifi");
  await act(async () => {
    fireEvent.change(search, { target: { value: "outra" } });
  });
  await act(async () => void view.rerender(tab(2, "wifi")));
  expect(search.value).toBe("wifi");
  await act(async () => void view.rerender(tab(3, "senha")));
  expect(search.value).toBe("senha");
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
  expect(calls.filter((c) => c.cmd === "notes_search").at(-1)?.args?.query).toBe("senha");
});

async function listWith(note: Record<string, unknown>) {
  notes = [{ id: "n1", title: "wifi", body: "senha", tags: ["casa"], created_at: 1, updated_at: 1, fixada: false, ...note }];
  render(
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={false} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
}

test("clicking the tag filters by the exact tag", async () => {
  await listWith({});
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "#casa" }));
    await new Promise((ready) => setTimeout(ready, 250));
  });
  expect((screen.getByLabelText("buscar notas") as HTMLInputElement).value).toBe("#casa");
  expect(calls.some((c) => c.cmd === "notes_search" && c.args?.query === "#casa")).toBe(true);
});

test("pinning asks the vault, reloads, and announces it to the screen reader", async () => {
  await listWith({});
  const before = calls.filter((c) => c.cmd === "notes_search").length;
  await act(async () => {
    fireEvent.click(screen.getByLabelText("fixar wifi no topo"));
    await Promise.resolve();
  });
  expect(calls.find((c) => c.cmd === "note_pin")?.args).toEqual({ id: "n1" });
  expect(calls.filter((c) => c.cmd === "notes_search").length).toBeGreaterThan(before);
  expect(screen.getByText(/fixada no topo/).getAttribute("role")).toBe("status");
});

test("exporting asks the vault for a path and announces where it was saved", async () => {
  await listWith({});
  await act(async () => {
    fireEvent.click(screen.getByLabelText("exportar wifi como markdown"));
    await Promise.resolve();
  });
  expect(calls.find((c) => c.cmd === "note_export_md")?.args).toEqual({ id: "n1" });
  expect(screen.getByText(/exportada em C:\\fake\\wifi\.md/).getAttribute("role")).toBe("status");
});

test("duplicating a card saves a copy with the same content, tags and link, then announces it", async () => {
  await listWith({ link: { kind: "task", id: "t1", label: "pagar conta" } });
  const before = calls.filter((c) => c.cmd === "notes_search").length;
  await act(async () => {
    fireEvent.click(screen.getByLabelText("duplicar wifi"));
    await Promise.resolve();
  });
  expect(calls.find((c) => c.cmd === "note_save")?.args).toMatchObject({
    id: null,
    title: "wifi (cópia)",
    body: "senha",
    tags: ["casa"],
    link: { kind: "task", id: "t1", label: "pagar conta" },
  });
  expect(calls.filter((c) => c.cmd === "notes_search").length).toBeGreaterThan(before);
  expect(screen.getByText('"wifi (cópia)" duplicada').getAttribute("role")).toBe("status");
});

test("typing a search term highlights it inside the visible cards", async () => {
  await listWith({});
  await act(async () => {
    fireEvent.change(screen.getByLabelText("buscar notas"), { target: { value: "wifi" } });
    await new Promise((ready) => setTimeout(ready, 250));
  });
  const mark = document.querySelector("mark");
  expect(mark?.textContent).toBe("wifi");
});

test("privacy mode blurs the title and body without hiding the card", async () => {
  notes = [{ id: "n1", title: "wifi", body: "senha", tags: [], created_at: 1, updated_at: 1, fixada: false }];
  render(
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={true} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
  expect(screen.getByText("wifi").className).toContain("blur-sm");
  expect(screen.getByText("senha").closest(".blur-sm")).toBeTruthy();
});

test("a pinned note shows the pin without depending on hover", async () => {
  await listWith({ fixada: true });
  const pin = screen.getByLabelText("desafixar wifi");
  expect(pin.getAttribute("aria-pressed")).toBe("true");
  expect(pin.className).not.toContain("opacity-0");
});

async function mountLinked(link: Record<string, unknown>, onOpenLinkItem?: (kind: string, id: string) => void) {
  const callsToTabs: string[] = [];
  notes = [{ id: "n1", title: "wifi", body: "senha", tags: [], created_at: 1, updated_at: 1, fixada: false, link }];
  render(
    <ToastProvider>
      <NotesTab
        today="2026-09-09"
        privacy={false}
        onOpenTasks={() => callsToTabs.push("tasks")}
        onOpenAgenda={() => callsToTabs.push("agenda")}
        onOpenLinkItem={onOpenLinkItem}
        onError={() => {}}
      />
    </ToastProvider>,
  );
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
  return callsToTabs;
}

test("clicking a task link asks the shell for the exact task instead of just the Tasks tab", async () => {
  const jumps: string[] = [];
  await mountLinked({ kind: "task", id: "t1", label: "pagar conta" }, (kind, id) => jumps.push(`${kind}:${id}`));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "pagar conta" }));
  });
  expect(jumps).toEqual(["task:t1"]);
});

test("clicking an event link asks the shell for the exact agenda event", async () => {
  const jumps: string[] = [];
  const tabs = await mountLinked({ kind: "event", id: "e1", label: "Daily" }, (kind, id) => jumps.push(`${kind}:${id}`));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Daily" }));
  });
  expect(jumps).toEqual(["event:e1"]);
  expect(tabs).toEqual([]);
});

test("a link without an id or without an exact handler falls back to the plain tab", async () => {
  const jumps: string[] = [];
  let tabs = await mountLinked({ kind: "task", id: "", label: "sem alvo" }, (kind, id) => jumps.push(`${kind}:${id}`));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "sem alvo" }));
  });
  expect(jumps).toEqual([]);
  expect(tabs).toEqual(["tasks"]);
  cleanup();

  tabs = await mountLinked({ kind: "event", id: "e1", label: "Daily" });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Daily" }));
  });
  expect(tabs).toEqual(["agenda"]);
});

test("a large vault renders one page and loads the rest on demand", async () => {
  notes = Array.from({ length: 120 }, (_, i) => ({ id: `n${i}`, title: `nota ${i}`, body: "", tags: [], created_at: i, updated_at: i }));
  render(
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={false} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 250));
  });
  expect(screen.getAllByText(/^nota \d+$/).length).toBe(50);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "mostrar mais (70 restantes)" }));
    await Promise.resolve();
  });
  expect(screen.getAllByText(/^nota \d+$/).length).toBe(100);
  expect(calls.at(-1)?.args).toEqual({ query: "", limit: 100 });
});

test("a slow reply for an older search never replaces the results of the newer one", async () => {
  const note = (title: string) => ({ id: title, title, body: "", tags: [], created_at: 1, updated_at: 1 });
  const wait = (ms: number) => new Promise((ready) => setTimeout(ready, ms));
  search = async (args) => {
    if (args.query === "a") await wait(400);
    return { total: 1, items: [note(args.query === "a" ? "111" : args.query === "ab" ? "222" : "000")] };
  };
  render(
    <ToastProvider>
      <NotesTab today="2026-09-09" privacy={false} onOpenTasks={() => {}} onOpenAgenda={() => {}} onError={() => {}} />
    </ToastProvider>,
  );
  await act(async () => {
    await wait(250);
    fireEvent.change(screen.getByLabelText("buscar notas"), { target: { value: "a" } });
    await wait(200);
    fireEvent.change(screen.getByLabelText("buscar notas"), { target: { value: "ab" } });
    await wait(600);
  });
  expect(screen.getByText("222")).toBeTruthy();
  expect(screen.queryByText("111")).toBeNull();
});

test("a note's images show as thumbnails on the card and inline in the editor, never as raw markup", async () => {
  await listWith({ body: "planta da sala\n![](canto-img:ab12)\n![](canto-img:cd34)" });
  await act(async () => {
    await new Promise((ready) => setTimeout(ready, 0));
  });
  const thumbs = screen.getByRole("group", { name: "imagens da nota" });
  expect([...thumbs.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual([
    "data:image/png;base64,QUI=",
    "data:image/png;base64,Q0Q=",
  ]);
  expect(screen.queryByText(/canto-img/)).toBeNull();
  await act(async () => {
    fireEvent.click(screen.getByText("wifi"));
    await new Promise((ready) => setTimeout(ready, 0));
  });
  const body = screen.getByRole("textbox", { name: "conteúdo do card" });
  expect([...body.querySelectorAll("img")].map((i) => i.getAttribute("src"))).toEqual([
    "data:image/png;base64,QUI=",
    "data:image/png;base64,Q0Q=",
  ]);
  expect(body.textContent).not.toContain("canto-img");
});

test("formatting with the bar and saving sends the markdown body to note_save", async () => {
  await listWith({ body: "comprar pão" });
  await act(async () => {
    fireEvent.click(screen.getByText("wifi"));
  });
  const body = screen.getByRole("textbox", { name: "conteúdo do card" });
  const editor = (body as unknown as { editor: import("@tiptap/core").Editor }).editor;
  await act(async () => {
    editor.commands.setTextSelection({ from: 1, to: 12 });
    fireEvent.click(screen.getByRole("button", { name: "lista de tarefas" }));
    fireEvent.click(screen.getByRole("button", { name: "salvar" }));
    await Promise.resolve();
  });
  expect(calls.find((c) => c.cmd === "note_save")?.args).toMatchObject({ id: "n1", title: "wifi", body: "- [ ] comprar pão" });
});

test("opening and saving a note without editing keeps its markdown byte for byte", async () => {
  const legacy = "# lista\n- [x] leite\n* ovos\n__forte__ e 2 * 3\n| a | b |\n|---|---|";
  await listWith({ body: legacy });
  await act(async () => {
    fireEvent.click(screen.getByText("wifi"));
  });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "salvar" }));
    await Promise.resolve();
  });
  expect(calls.find((c) => c.cmd === "note_save")?.args).toMatchObject({ body: legacy });
});

test("the card shows the note's markdown rendered, not its raw syntax", async () => {
  await listWith({
    body: "# Pauta\n- [x] **escopo** fechado\n- [ ] prazo\n\nveja o [site](https://exemplo.com) e `npm test`\n<b>html cru</b>",
  });
  expect(screen.getByText("Pauta").closest("button")).toBeTruthy();
  expect(screen.getByText("escopo").closest("strong")).toBeTruthy();
  expect(screen.getByText("npm test").tagName).toBe("CODE");
  expect(screen.getByText("site").closest(".underline")).toBeTruthy();
  expect(screen.getAllByText("☑")).toHaveLength(1);
  expect(screen.getAllByText("☐")).toHaveLength(1);
  expect(screen.queryByText(/# Pauta|\*\*escopo|\]\(https/)).toBeNull();
  expect(document.querySelector("b")).toBeNull();
  expect(document.body.textContent).toContain("<b>html cru</b>");
});

test("a numbered list in the card starts at its own first number", async () => {
  await listWith({ body: "1. um\n2. dois" });
  const list = screen.getByText("um").closest("ol");
  expect(list?.getAttribute("start")).toBe("1");
  expect(list?.querySelectorAll("li")).toHaveLength(2);
});
