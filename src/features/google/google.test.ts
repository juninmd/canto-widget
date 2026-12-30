import { expect, test } from "bun:test";
import { dueDay, googleGate, initials, isLate, shortWhen } from "./google";

test("the gate tells a missing login from a login without the new scopes", () => {
  expect(googleGate("entre com o Google para ver a agenda")).toBe("connect");
  expect(googleGate("reconecte o Google em Ajustes para liberar Gmail, Tarefas e Drive")).toBe("reconnect");
  expect(googleGate("reconnect Google in Settings to allow Gmail, Tasks and Drive")).toBe("reconnect");
  expect(googleGate('token endpoint respondeu 400: {"error":"invalid_grant"}')).toBe("reconnect");
  expect(googleGate('calendar respondeu 401: {"error":"invalid_token"}')).toBe("reconnect");
  expect(googleGate('token endpoint respondeu 400: {"error":"deleted_client"}')).toBe("reconnect");
  expect(googleGate("google: gmail respondeu 500")).toBeNull();
  expect(googleGate("")).toBeNull();
});

test("today shows the time and another day the short date", () => {
  const now = new Date(2026, 9, 21, 15, 0);
  expect(shortWhen(new Date(2026, 9, 21, 10, 42), now)).toBe("10:42");
  expect(shortWhen(new Date(2026, 9, 20, 23, 0), now)).toBe("20/10");
  expect(shortWhen(new Date("nope"), now)).toBe("");
});

test("a due day is read as a plain day and is late only before today", () => {
  expect(dueDay("2026-10-20")).toBe("20/10");
  expect(dueDay("")).toBe("");
  expect(isLate("2026-10-20", "2026-10-21")).toBe(true);
  expect(isLate("2026-10-21", "2026-10-21")).toBe(false);
  expect(isLate("", "2026-10-21")).toBe(false);
});

test("initials come from the first two words of a name or address", () => {
  expect(initials("Marina Lopes")).toBe("ML");
  expect(initials("Banco Aurora S.A.")).toBe("BA");
  expect(initials("ana@exemplo.com")).toBe("AE");
});

test("an initial is a whole character, so an emoji opening a name stays valid", () => {
  expect(initials("🚀 Product Hunt")).toBe("🚀P");
});

test("the gate knows both wordings Rust sends, in Portuguese and in English", async () => {
  const wordings = async (file: string, start: string) => {
    const source = await Bun.file(new URL(`../../../src-tauri/src/google/${file}`, import.meta.url)).text();
    return new RegExp(`"(${start}[^"]*)",\\s*"([^"]*)"`).exec(source)!.slice(1);
  };
  for (const text of await wordings("token.rs", "entre com o Google")) expect(googleGate(text), text).toBe("connect");
  for (const text of await wordings("api.rs", "reconecte o Google")) expect(googleGate(text), text).toBe("reconnect");
});
