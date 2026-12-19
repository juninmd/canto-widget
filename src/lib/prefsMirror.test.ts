import { afterEach, beforeEach, expect, mock, test } from "bun:test";

type Call = { cmd: string; args: Record<string, unknown> };
const calls: Call[] = [];
let file: Record<string, string> | "fail" | Promise<Record<string, string>> = {};
let failWrites = false;

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: Record<string, unknown> = {}) => {
    calls.push({ cmd, args });
    if (cmd === "prefs_set_many" && failWrites) return Promise.reject("disco cheio");
    if (file === "fail") return Promise.reject("sem arquivo");
    return Promise.resolve(cmd === "prefs_get" ? file : null);
  },
}));

const { syncPrefs, mirrorPref, restart } = await import("./prefsMirror");
const { parseHidden } = await import("../shell/tabs");
let reloads = 0;
restart.now = () => void reloads++;

const flush = () => window.dispatchEvent(new Event("pagehide"));
const batchCalls = () => calls.filter((c) => c.cmd === "prefs_set_many");
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

beforeEach(() => {
  calls.length = 0;
  file = {};
  failWrites = false;
  reloads = 0;
  localStorage.clear();
  sessionStorage.clear();
  localStorage.setItem("canto.language", "pt-BR");
  // Clears any stale debounced batch left by the prototype watcher from a previous test.
  flush();
  calls.length = 0;
});
afterEach(() => {
  flush();
  localStorage.clear();
});

test("after an update empties the webview's storage, the visible tabs come back from the file", async () => {
  file = { "canto.hiddenTabs": '["gitlab"]', "canto.tabLayout": "vertical" };
  await syncPrefs();
  expect(parseHidden(localStorage.getItem("canto.hiddenTabs"))).toEqual(["gitlab"]);
  expect(localStorage.getItem("canto.tabLayout")).toBe("vertical");
  expect(batchCalls().some((c) => JSON.stringify(c.args).includes("canto.hiddenTabs"))).toBe(false);
});

test("other choices (theme, language) come back too, and the page reloads once to show them", async () => {
  localStorage.removeItem("canto.language");
  file = { "canto.skin": "noite", "canto.language": "en", "canto.densidade": "compacta" };
  await syncPrefs();
  expect(localStorage.getItem("canto.skin")).toBe("noite");
  expect(localStorage.getItem("canto.language")).toBe("en");
  expect(reloads).toBe(1);
  await syncPrefs();
  expect(reloads).toBe(1);
});

test("an older copy left in the webview loses to the newer one in the file", async () => {
  localStorage.setItem("canto.hiddenTabs", "[]");
  localStorage.setItem("canto.prefsSavedAt", "100");
  file = { "canto.hiddenTabs": '["notes"]', "canto.prefsSavedAt": "200" };
  await syncPrefs();
  expect(localStorage.getItem("canto.hiddenTabs")).toBe('["notes"]');
  flush();
  expect(batchCalls().some((c) => JSON.stringify(c.args).includes("canto.hiddenTabs"))).toBe(false);
});

test("a choice only the webview has, or a newer one, goes to the file in one batch", async () => {
  localStorage.setItem("canto.hiddenTabs", "[]");
  localStorage.setItem("canto.tabLayout", "horizontal");
  localStorage.setItem("canto.prefsSavedAt", "300");
  file = { "canto.tabLayout": "vertical", "canto.prefsSavedAt": "200" };
  await syncPrefs();
  expect(localStorage.getItem("canto.tabLayout")).toBe("horizontal");
  flush();
  const sent = batchCalls();
  expect(sent).toHaveLength(1);
  const entries = sent[0].args.entries as Record<string, string>;
  expect(entries["canto.hiddenTabs"]).toBe("[]");
  expect(entries["canto.tabLayout"]).toBe("horizontal");
  expect(entries["canto.prefsSavedAt"]).toBe("300");
  expect(reloads).toBe(0);
});

test("after the sync, any changed choice is stamped and copied to the file", async () => {
  await syncPrefs();
  flush();
  calls.length = 0;
  // happy-dom's storage is a proxy that skips the prototype; a webview calls it.
  const setItem = (key: string, value: string) => Storage.prototype.setItem.call(localStorage, key, value);
  setItem("canto.skin", "papel");
  setItem("canto.skin", "papel");
  setItem("outra.coisa", "x");
  flush();
  const sent = batchCalls();
  expect(sent).toHaveLength(1);
  const entries = sent[0].args.entries as Record<string, string>;
  expect(Object.keys(entries).sort()).toEqual(["canto.prefsSavedAt", "canto.skin"]);
  expect(entries["canto.skin"]).toBe("papel");
  expect(Number(localStorage.getItem("canto.prefsSavedAt"))).toBeGreaterThan(0);
});

test("a burst of ten writes coalesces into one debounced async persistence", async () => {
  await syncPrefs();
  flush();
  calls.length = 0;
  for (let i = 0; i < 10; i++) {
    mirrorPref(`canto.burst${i}`, String(i));
  }
  expect(batchCalls()).toHaveLength(0);
  await wait(320);
  const sent = batchCalls();
  expect(sent).toHaveLength(1);
  const entries = sent[0].args.entries as Record<string, string>;
  expect(Object.keys(entries)).toHaveLength(10);
  expect(entries["canto.burst9"]).toBe("9");
});

test("hiding the page flushes pending preferences without waiting for the debounce", async () => {
  await syncPrefs();
  flush();
  calls.length = 0;
  mirrorPref("canto.fold", "0");
  expect(batchCalls()).toHaveLength(0);
  window.dispatchEvent(new Event("pagehide"));
  expect(batchCalls()).toHaveLength(1);
  expect((batchCalls()[0].args.entries as Record<string, string>)["canto.fold"]).toBe("0");
});

test("a disk failure is swallowed and never blocks later preferences", async () => {
  await syncPrefs();
  flush();
  calls.length = 0;
  failWrites = true;
  mirrorPref("canto.skin", "noite");
  flush();
  await Promise.resolve();
  expect(batchCalls()).toHaveLength(1);
  failWrites = false;
  calls.length = 0;
  mirrorPref("canto.skin", "papel");
  flush();
  expect(batchCalls()).toHaveLength(1);
  expect((batchCalls()[0].args.entries as Record<string, string>)["canto.skin"]).toBe("papel");
});

test("a missing file leaves the webview's storage alone and never blocks the start", async () => {
  localStorage.setItem("canto.hiddenTabs", '["notes"]');
  file = "fail";
  await syncPrefs();
  expect(localStorage.getItem("canto.hiddenTabs")).toBe('["notes"]');
  mirrorPref("canto.hiddenTabs", "[]");
  flush();
  expect(batchCalls().at(-1)?.args.entries).toEqual({ "canto.hiddenTabs": "[]" });
});

test("a file slower than the start still brings the saved tabs back", async () => {
  let answer: (saved: Record<string, string>) => void = () => {};
  file = new Promise((done) => (answer = done));
  await syncPrefs();
  expect(localStorage.getItem("canto.hiddenTabs")).toBeNull();
  answer({ "canto.hiddenTabs": '["gitlab"]' });
  await new Promise((done) => setTimeout(done, 0));
  expect(localStorage.getItem("canto.hiddenTabs")).toBe('["gitlab"]');
  expect(reloads).toBe(1);
});
