import { expect, test } from "bun:test";
import { DESKTOP_ONLY_SECTIONS, forPlatform, GROUPS, parseOpenGroups, sectionMatches } from "./settingsGroups";
import { CATALOGS } from "../../i18n/catalogs";

test("every section lives in exactly one group", () => {
  const all = GROUPS.flatMap((g) => [...g.sections, ...g.sensitive]);
  expect(new Set(all).size).toBe(all.length);
  expect(all.length).toBe(29);
});

test("search ignores accents and case and needs every word", () => {
  expect(sectionMatches("security", "privacy", "SENHA")).toBe(true);
  expect(sectionMatches("security", "privacy", "seguranca")).toBe(true);
  expect(sectionMatches("security", "privacy", "senha agenda")).toBe(false);
  expect(sectionMatches("skin", "appearance", "theme")).toBe(true);
});

test("a group name matches all of its sections", () => {
  expect(sectionMatches("backup", "data", "contas")).toBe(true);
  expect(sectionMatches("update", "app", "contas")).toBe(false);
});

test("saved groups: first one by default, corrupt data and unknown ids are ignored", () => {
  expect(parseOpenGroups(null)).toEqual(["appearance"]);
  expect(parseOpenGroups("{")).toEqual(["appearance"]);
  expect(parseOpenGroups('["data","nope","app"]')).toEqual(["data", "app"]);
  expect(parseOpenGroups("[]")).toEqual([]);
});

test("search uses the active catalog: localized titles and hints work in pt-BR, en, es and non-Latin locales", () => {
  expect(sectionMatches("security", "privacy", "desbloqueios", CATALOGS["pt-BR"])).toBe(true);
  expect(sectionMatches("security", "privacy", "unlocks", CATALOGS.en)).toBe(true);
  expect(sectionMatches("security", "privacy", "Seguridad", CATALOGS.es)).toBe(true);
  expect(sectionMatches("security", "privacy", "privacidad", CATALOGS.es)).toBe(true);
  expect(sectionMatches("security", "privacy", "セキュリティ", CATALOGS.ja)).toBe(true);
  expect(sectionMatches("security", "privacy", "보안", CATALOGS.ko)).toBe(true);
  expect(sectionMatches("security", "privacy", "安全性", CATALOGS.zh)).toBe(true);
  // A localized Spanish title must not leak into an unrelated section.
  expect(sectionMatches("update", "app", "Seguridad", CATALOGS.es)).toBe(false);
});

test("every one of the 42 catalogs indexes its own section and group titles", () => {
  for (const [language, messages] of Object.entries(CATALOGS)) {
    expect(sectionMatches("security", "privacy", messages["settings.security.title"], messages), language).toBe(true);
    expect(sectionMatches("skin", "appearance", messages["theme.title"], messages), language).toBe(true);
    expect(sectionMatches("backup", "data", messages["settings.backup.title"], messages), language).toBe(true);
    expect(sectionMatches("sidebar", "app", messages["settings.group.app"], messages), language).toBe(true);
  }
});

test("a phone keeps no window, tray, shortcut, focused-app or updater setting", () => {
  const phone = forPlatform(GROUPS, true);
  const kept = phone.flatMap((g) => [...g.sections, ...g.sensitive]);
  for (const s of DESKTOP_ONLY_SECTIONS) expect(kept).not.toContain(s);
  expect(kept).toContain("backup");
  expect(kept).toContain("security");
  // "app" had only desktop sections, so the group goes away instead of rendering an empty heading.
  expect(phone.map((g) => g.id)).not.toContain("app");
});

test("the desktop keeps every section", () => {
  expect(forPlatform(GROUPS, false)).toBe(GROUPS);
});
