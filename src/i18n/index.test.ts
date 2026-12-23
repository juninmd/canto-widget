import { expect, test } from "bun:test";
import { en } from "./en";
import { es } from "./es";
import { ptBR } from "./pt-BR";
import { CATALOGS } from "./catalogs";
import { languageNames, localeFor } from "./languages";

test("every message is a non-empty string", () => {
  for (const [key, value] of Object.entries(ptBR)) {
    expect(typeof value, key).toBe("string");
    expect((value as string).trim().length, key).toBeGreaterThan(0);
  }
});

test("every selectable language has a full catalog, valid locale and intact placeholders", () => {
  const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
  const keys = Object.keys(ptBR).sort();
  for (const [language] of languageNames) {
    const messages = CATALOGS[language];
    expect(Object.keys(messages).sort(), language).toEqual(keys);
    expect(() => new Intl.DateTimeFormat(localeFor(language)).format(new Date())).not.toThrow();
    for (const key of keys) {
      const translated = messages[key as keyof typeof ptBR];
      expect(translated.trim().length, `${language}:${key}`).toBeGreaterThan(0);
      expect(translated, `${language}:${key}`).not.toContain("__CANTO_");
      expect(placeholders(translated), `${language}:${key}`).toEqual(placeholders(ptBR[key as keyof typeof ptBR]));
    }
    expect(messages["app.name"], language).toBe(en["app.name"]);
    expect(messages["tasks.addPlaceholder"], language).toContain(
      language === "pt-BR" ? "Daily às 9h30 !alta" : language === "es" ? "9:30 !alta" : "Daily at 9:30 !high",
    );
  }
});

test("t fills placeholders and leaves unknown ones visible", async () => {
  const { t } = await import(".");
  expect(t("status.updatedAgo", { ago: "agora" })).toBe("atualizado agora");
  expect(t("status.updatedAgo")).toBe("atualizado {ago}");
  expect(t("status.updatedAgo", { other: 1 })).toBe("atualizado {ago}");
});

for (const [name, catalog] of [["English", en], ["Spanish", es]] as const) {
  test(`the ${name} catalog has exactly the same keys and placeholders as pt-BR`, () => {
    const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    expect(Object.keys(catalog).sort()).toEqual(Object.keys(ptBR).sort());
    for (const [key, text] of Object.entries(ptBR)) {
      const translated = (catalog as Record<string, string>)[key];
      expect(translated.trim().length, key).toBeGreaterThan(0);
      expect(placeholders(translated), key).toEqual(placeholders(text as string));
    }
  });
}

test("only the chosen catalog loads at startup: index.ts imports none of them eagerly", async () => {
  const source = await Bun.file(new URL("./index.ts", import.meta.url)).text();
  expect(source).not.toMatch(/^import \{[^}]*\} from "\.\/(pt-BR|en|es)";$/m);
  const { catalogLoaders } = await import("./loaders");
  expect(await catalogLoaders["pt-BR"]()).toBe(ptBR);
  expect(await catalogLoaders.en()).toBe(en);
  expect(await catalogLoaders.es()).toBe(es);
});

test("a count of one takes the singular word, any other the plural", async () => {
  const { t } = await import(".");
  expect(t("lock.failedAttempts", { n: 1 })).toBe("1 tentativa falha desde o último acesso");
  expect(t("lock.failedAttempts", { n: 2 })).toBe("2 tentativas falhas desde o último acesso");
  expect(t("dev.git.wt.done", { n: 1, b: 0 })).toBe("1 worktree removida, 0 branches apagadas.");
});

test("every plural names a parameter the message really receives", () => {
  for (const [language, catalog] of Object.entries(CATALOGS)) {
    for (const [key, text] of Object.entries(catalog as Record<string, string>)) {
      const groups = [...text.matchAll(/\{[^{}]*\|[^{}]*\}/g)].map((m) => m[0]);
      for (const group of groups) expect(group, `${language}:${key}`).toMatch(/^\{\w+\|[^|{}]+\|[^|{}]+\}$/);
    }
  }
});

test("status, endpoint and commenter counts agree with a count of one", async () => {
  const { t } = await import(".");
  expect(t("status.summary", { bad: 0, ok: 1 })).toBe("0 com problema · 1 operacional");
  expect(t("status.summary", { bad: 1, ok: 3 })).toBe("1 com problema · 3 operacionais");
  expect(t("uiStatus.count", { n: 1 })).toBe("1 endpoint");
  expect(t("uiStatus.count", { n: 4 })).toBe("4 endpoints");
  expect(t("forge.commenters.subtitle", { people: 1, comments: 1, prs: 1 })).toBe("1 pessoa · 1 comentário em 1 PR");
  expect(t("forge.commenters.subtitle", { people: 2, comments: 5, prs: 3 })).toBe("2 pessoas · 5 comentários em 3 PRs");
});
