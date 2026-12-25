import { afterEach, expect, test } from "bun:test";
import { knownTabs } from "../../shell/tabs";
import { createProfileStore, newProfile, parseProfiles, profileForWifi, MAX_PROFILES } from "./profiles";

afterEach(() => localStorage.clear());

const setup = { hidden: ["steam" as const, "market" as const], skin: "dracula" as const, dnd: true };

test("a profile is read back with what it bundled, and garbage is dropped entry by entry", () => {
  const good = newProfile("Trabalho", setup, " Escritorio-Exemplo ");
  const known = knownTabs();
  const list = parseProfiles(
    JSON.stringify([{ ...good, known }, { id: "x" }, { id: "y", name: "  " }, { id: good.id, name: "repetido" }, { id: "z", name: "Casa", hidden: ["nope", "steam"], known, skin: "inexistente", dnd: "yes", wifi: 5 }, 7, null]),
  );
  expect(list.map((p) => p.name)).toEqual(["Trabalho", "Casa"]);
  expect(list[0]).toMatchObject({ hidden: ["market", "steam"], skin: "dracula", dnd: true, wifi: "Escritorio-Exemplo" });
  expect(list[1]).toMatchObject({ hidden: ["steam"], skin: "padrao", dnd: false, wifi: "" });
});

test("a profile saved before Google Tarefas had a tab keeps it inside Tarefas; one saved with the tab on keeps the tab", () => {
  const old = { id: "a", name: "Antigo", hidden: ["steam"] };
  expect(parseProfiles(JSON.stringify([old]))[0].hidden).toEqual(["gtasks", "steam"]);
  createProfileStore().add(newProfile("Novo", { ...setup, hidden: ["steam"] }));
  expect(createProfileStore().list()[0].hidden).toEqual(["steam"]);
});

test("unreadable storage is an empty list, not a crash", () => {
  expect(parseProfiles("{nao json")).toEqual([]);
  expect(parseProfiles('{"a":1}')).toEqual([]);
  expect(parseProfiles(null)).toEqual([]);
});

test("a network picks its profile by exact name in any case, and an unbound profile never matches", () => {
  const work = newProfile("Trabalho", setup, "Escritorio-Exemplo");
  const home = newProfile("Casa", setup, "");
  expect(profileForWifi([home, work], "escritorio-exemplo")?.name).toBe("Trabalho");
  expect(profileForWifi([home, work], "Escritorio-Exemplo-5G")).toBeNull();
  expect(profileForWifi([home, work], "")).toBeNull();
  expect(profileForWifi([home, work], null)).toBeNull();
  expect(profileForWifi([home], "")).toBeNull();
});

test("the store keeps its list and the active one across a reload, forgets a removed profile and caps the count", () => {
  const store = createProfileStore();
  const a = newProfile("Trabalho", setup);
  expect(store.add(a)).toBe(true);
  store.setActive(a.id);
  expect(createProfileStore().active()).toBe(a.id);
  expect(createProfileStore().list()).toHaveLength(1);
  store.update(a.id, { name: "Escritório", wifi: " Rede-Exemplo " });
  expect(createProfileStore().list()[0]).toMatchObject({ name: "Escritório", wifi: "Rede-Exemplo" });
  store.update(a.id, { name: "   " });
  expect(store.list()[0].name).toBe("Escritório");
  store.remove(a.id);
  expect(store.active()).toBeNull();
  expect(createProfileStore().list()).toEqual([]);
  for (let i = 0; i < MAX_PROFILES; i++) expect(store.add(newProfile(`P${i}`, setup))).toBe(true);
  expect(store.add(newProfile("demais", setup))).toBe(false);
  expect(store.add({ ...newProfile("x", setup), name: "" })).toBe(false);
});
