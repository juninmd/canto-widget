import { beforeEach, expect, mock, test } from "bun:test";

const calls: string[] = [];
let failing = "";
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push(cmd);
    if (cmd === failing) return Promise.reject(new Error("não deu"));
    return Promise.resolve(cmd === "task_add" || cmd === "note_save" ? { id: "novo", ...args } : null);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ emit: () => Promise.resolve(), listen: () => Promise.resolve(() => {}) }));

const { catchText, holdsText, keep, readDrop } = await import("./capture");

const NOW = new Date(2026, 11, 28, 9, 0);
const drop = (data: Record<string, string>) => ({ types: Object.keys(data), getData: (type: string) => data[type] ?? "" }) as unknown as DataTransfer;

beforeEach(() => {
  calls.length = 0;
  failing = "";
});

test("a short text becomes a task with the day and the time it names", () => {
  expect(catchText("  Ligar para a gráfica amanhã às 15h ", "", NOW)).toMatchObject({ kind: "task", quick: { title: "Ligar para a gráfica", day: "2026-12-29", time: "15:00" } });
});

test("a link, several lines or a long text become a note", () => {
  expect(catchText("https://example.com/guia/", "", NOW)).toEqual({ kind: "note", title: "example.com/guia", body: "https://example.com/guia/" });
  expect(catchText("https://example.com/guia", " Guia\n de viagem ", NOW)).toMatchObject({ title: "Guia de viagem" });
  expect(catchText("Compras\nleite\npão", "", NOW)).toEqual({ kind: "note", title: "Compras", body: "Compras\nleite\npão" });
  const long = "🦜".repeat(150);
  const note = catchText(long, "", NOW);
  expect(note).toMatchObject({ kind: "note", body: long });
  // Cut by character: half an emoji would show as a broken square.
  expect(note?.kind === "note" && Array.from(note.title).length).toBe(80);
});

test("nothing readable is not saved, and only web addresses count as links", () => {
  expect(catchText(" \n ", "", NOW)).toBeNull();
  expect(catchText("javascript:alert(1)", "", NOW)?.kind).toBe("task");
});

test("a dropped link keeps the words it had on the page", () => {
  const data = { "text/uri-list": "# de um site\nhttps://example.com/a\n", "text/html": '<a href="https://example.com/a"><b>Artigo</b> bom</a>', "text/plain": "https://example.com/a" };
  expect(readDrop(drop(data))).toEqual({ kind: "note", title: "Artigo bom", body: "https://example.com/a" });
});

test("a file is not taken, since there is no place for it here", () => {
  expect(holdsText(drop({ Files: "", "text/plain": "x" }))).toBe(false);
  expect(holdsText(drop({ "text/plain": "x" }))).toBe(true);
  expect(holdsText(drop({ "image/png": "" }))).toBe(false);
});

test("a task that could not get its time is not left half made", async () => {
  failing = "task_set_schedule";
  await expect(keep(catchText("Reunião às 15h", "", NOW)!)).rejects.toThrow();
  expect(calls).toEqual(["task_add", "task_set_schedule", "item_delete"]);
});
