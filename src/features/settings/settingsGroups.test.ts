import { expect, test } from "bun:test";
import { DESKTOP_ONLY_SECTIONS, forPlatform, GROUPS, sectionMatches, sectionsOf } from "./settingsGroups";
import { CATALOGS } from "../../i18n/catalogs";

test("every section lives in exactly one group", () => {
  const all = GROUPS.flatMap((g) => g.pages.flatMap(sectionsOf));
  expect(new Set(all).size).toBe(all.length);
  expect(all.length).toBe(32);
});

test("search ignores accents and case and needs every word", () => {
  expect(sectionMatches("security", "vault", "SENHA")).toBe(true);
  expect(sectionMatches("security", "vault", "seguranca")).toBe(true);
  expect(sectionMatches("security", "vault", "senha agenda")).toBe(false);
  expect(sectionMatches("skin", "appearance", "theme")).toBe(true);
});

test("a group name matches all of its sections", () => {
  expect(sectionMatches("mcp", "accounts", "contas")).toBe(true);
  expect(sectionMatches("update", "app", "contas")).toBe(false);
});

test("a page name matches its sections, not the rest of the tab", () => {
  expect(sectionMatches("dnd", "notifications", "avisos foco")).toBe(true);
  expect(sectionMatches("alertPlace", "notifications", "avisos foco")).toBe(false);
});

test("words of the old groups still find their settings", () => {
  expect(sectionMatches("security", "vault", "privacidade")).toBe(true);
  expect(sectionMatches("skin", "appearance", "aparência")).toBe(true);
  expect(sectionMatches("dnd", "notifications", "notificações")).toBe(true);
  expect(sectionMatches("google", "accounts", "dados")).toBe(true);
});

test("search uses the active catalog: localized titles and hints work in pt-BR, en, es and non-Latin locales", () => {
  expect(sectionMatches("security", "vault", "desbloqueios", CATALOGS["pt-BR"])).toBe(true);
  expect(sectionMatches("security", "vault", "unlocks", CATALOGS.en)).toBe(true);
  expect(sectionMatches("security", "vault", "Seguridad", CATALOGS.es)).toBe(true);
  expect(sectionMatches("security", "vault", "privacidad", CATALOGS.es)).toBe(true);
  expect(sectionMatches("security", "vault", "セキュリティ", CATALOGS.ja)).toBe(true);
  expect(sectionMatches("security", "vault", "보안", CATALOGS.ko)).toBe(true);
  expect(sectionMatches("security", "vault", "安全性", CATALOGS.zh)).toBe(true);
  // A localized Spanish title must not leak into an unrelated section.
  expect(sectionMatches("update", "app", "Seguridad", CATALOGS.es)).toBe(false);
});

test("every one of the 42 catalogs indexes its own section and group titles", () => {
  for (const [language, messages] of Object.entries(CATALOGS)) {
    expect(sectionMatches("security", "vault", messages["settings.security.title"], messages), language).toBe(true);
    expect(sectionMatches("skin", "appearance", messages["theme.title"], messages), language).toBe(true);
    expect(sectionMatches("backup", "vault", messages["settings.backup.title"], messages), language).toBe(true);
    expect(sectionMatches("sidebar", "app", messages["settings.group.app"], messages), language).toBe(true);
  }
});

test("a phone keeps no window, tray, shortcut, focused-app or updater setting", () => {
  const phone = forPlatform(GROUPS, true);
  const kept = phone.flatMap((g) => g.pages.flatMap(sectionsOf));
  for (const s of DESKTOP_ONLY_SECTIONS) expect(kept).not.toContain(s);
  expect(kept).toContain("backup");
  expect(kept).toContain("security");
  expect(phone.every((g) => g.pages.every((p) => sectionsOf(p).length > 0))).toBe(true);
  // "app" had only desktop sections, so the group goes away instead of rendering an empty heading.
  expect(phone.map((g) => g.id)).not.toContain("app");
});

test("the desktop keeps every section", () => {
  expect(forPlatform(GROUPS, false)).toBe(GROUPS);
});
