import { expect, type Page } from "@playwright/test";
import { calls, mockTauri, type Call } from "./mock";

/** Fictitious alerts of every kind the pop-up can ring, so a matrix can click each one's buttons. */
export const base = { end: "", all_day: false, location: "", meet: "", link: "", start: "" };
const min = (n: number) => new Date(Date.now() + n * 60_000).toISOString();

export const KINDS = {
  task: { ...base, id: "task:t1", title: "Enviar relatório semanal", start: min(0) },
  meeting: { ...base, id: "evt-1", title: "Daily do time", start: min(3), end: min(18), meet: "https://meet.example.com/a-b-c", link: "https://calendar.example.com/e/1", guests: 4, organizer: "Ana Exemplo" },
  meetingNoMeet: { ...base, id: "evt-2", title: "Almoço com cliente", start: min(5), end: min(65), link: "https://calendar.example.com/e/2", location: "Centro" },
  meetingBare: { ...base, id: "evt-3", title: "Bloco de foco", start: min(2), end: min(32) },
  invite: { ...base, id: "invite:evt-9", title: "Planejamento da 0.43", start: min(120), end: min(180), link: "https://calendar.example.com/e/9", organizer: "Rafael Lima" },
  statusMinor: { ...base, id: "status:exemplo", title: "Serviço Exemplo", start: min(-18), link: "https://status.example.com", description: "Latência alta", tag: "minor" },
  statusMajor: { ...base, id: "status:exemplo2", title: "Serviço Exemplo 2", start: min(-18), link: "https://status.example.com", tag: "major" },
  statusCritical: { ...base, id: "status:exemplo3", title: "Serviço Exemplo 3", start: min(-3), link: "https://status.example.com", tag: "critical" },
  statusMaint: { ...base, id: "status:exemplo4", title: "Serviço Exemplo 4", start: min(30), link: "https://status.example.com", tag: "maintenance" },
  statusNoLink: { ...base, id: "status:exemplo5", title: "Serviço sem página", start: min(-5), tag: "minor" },
  model: { ...base, id: "model:aurora", title: "Aurora 4", organizer: "Lumen Labs", description: "Lumen Labs · #1 com 73,2 pontos", tag: "Novo no top 10 · #1" },
  digest: { ...base, id: "digest:morning:2026-11-30", title: "Resumo do dia", description: "3 reuniões\n2 tarefas abertas", tag: "digest" },
  birthdayToday: { ...base, id: "birthday:today:2026-11-30", title: "2 aniversários hoje", description: "Davi Rocha\nMarina Lopes (faz 30 anos)", tag: "today", people: [
    { name: "Davi Rocha", nickname: "", phones: [], photo: "", age: null },
    { name: "Marina Lopes", nickname: "Mari", phones: ["+55 11 95555-0004"], photo: "", age: 30 },
  ] },
  birthdayEve: { ...base, id: "birthday:eve:2026-12-01", title: "Aniversário amanhã: Sofia Nogueira", description: "faz 41 anos", tag: "eve", people: [{ name: "Sofia Nogueira", nickname: "", phones: ["+55 41 96666-0005"], photo: "", age: 41 }] },
  weatherWatch: { ...base, id: "weather:rain", title: "Chuva forte à tarde", start: min(0), description: "Leve guarda-chuva", tag: "watch" },
  weatherSevere: { ...base, id: "weather:storm", title: "Tempestade", start: min(0), description: "Evite sair", tag: "severe" },
  systemWatch: { ...base, id: "system:disk", title: "Disco quase cheio", start: min(0), description: "92% usado", tag: "watch" },
  systemSevere: { ...base, id: "system:memory", title: "Memória esgotada", start: min(0), description: "98% usada", tag: "severe" },
  mention: { ...base, id: "mention:github:acme/atlas#12:1", title: "Alguém mencionou você", start: min(-4), link: "https://github.com/acme/atlas/pull/12#c1", sender: { name: "Ana", login: "ana", avatar: "" }, description: "@eu olha isso" },
  mentionNoLink: { ...base, id: "mention:gitlab:acme/atlas!7:2", title: "Menção sem link", start: min(-4), sender: { name: "Bia", login: "bia", avatar: "" } },
};

export const PR_TAGS = ["ci", "stalled", "approved", "changes", "ready", "conflict", "comment", "reply", "assigned", "updates", "others", "review", "ci-pass", "merged"] as const;
export const pr = (tag: string, n = 171, provider: "github" | "gitlab" = "github") => ({
  ...base,
  id: `pr:${tag}:acme/atlas${provider === "gitlab" ? "!" : "#"}${n}`,
  title: `Exemplo de PR ${n}`,
  start: min(-9),
  link: provider === "gitlab" ? `https://gitlab.example.com/acme/atlas/-/merge_requests/${n}` : `https://github.com/acme/atlas/pull/${n}`,
  organizer: `acme/atlas${provider === "gitlab" ? "!" : "#"}${n}`,
  tag,
  description: "Descrição curta do evento.",
});

/** Page errors and console errors are failures: a variation that renders but throws is not homologated. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // The dev server has no favicon: a 404 on a static file is not an app error.
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && errors.push(m.text()));
  return errors;
}

/** These specs follow the full card, kept in Settings; the default quiet styles have `alertquiet.e2e.ts`. */
export const fullCard = (page: Page) =>
  page.addInitScript(() => {
    if (localStorage.getItem("canto.alerts.display") === null) localStorage.setItem("canto.alerts.display", JSON.stringify({ style: "card" }));
  });

type Display = { mode?: "card" | "stack"; layout?: "h" | "v"; autoClose?: boolean; seconds?: number };
export async function ringWith(page: Page, alerts: unknown[], opts: { display?: Display; fixed?: Record<string, unknown> } = {}) {
  if (opts.display) {
    const d = { style: "card", mode: "card", layout: "h", autoClose: false, seconds: 15, ...opts.display };
    await page.addInitScript((v) => localStorage.setItem("canto.alerts.display", JSON.stringify(v)), d);
  }
  await fullCard(page);
  await mockTauri(page, { fixed: { alert_payload: alerts, ...opts.fixed } });
  await page.goto("/?alert");
  await expect(page.getByRole("alertdialog")).toBeVisible();
}

export const callsOf = async (page: Page, cmd: string): Promise<Call[]> => (await calls(page)).filter((c) => c.cmd === cmd);
