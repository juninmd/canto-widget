import { expect, test, type Page } from "@playwright/test";
import type { Routine } from "../src/lib/api";
import { ROUTINES } from "../scripts/media/data-routines";
import { GOOGLE, READS } from "../scripts/media/data-ops";
import { calls, mockTauri } from "./mock";
import { mockRoutines } from "./routinesFixture";

const task = (id: string, title: string, extra: object = {}) => ({
  id,
  title,
  done: false,
  day: "2026-10-09",
  created_at: 1,
  updated_at: 1,
  ...extra,
});

const event = (id: string, title: string, extra: object = {}) => ({
  id,
  title,
  start: new Date().toISOString(),
  end: new Date(Date.now() + 3_600_000).toISOString(),
  all_day: false,
  location: "",
  meet: "",
  link: "https://calendar.example.com/e/demo",
  ...extra,
});

type Note = { id: string; title: string; body: string; tags: string[]; created_at: number; updated_at: number };
const note = (id: string, title: string, body = ""): Note => ({ id, title, body, tags: [], created_at: 1, updated_at: 1 });

const EMPTY: Record<string, unknown> = {
  tasks_for_day: [],
  task_find: [],
  notes_search: { total: 0, items: [] },
  clip_list: { items: [], max_pinned: 100 },
  transcripts_list: [],
  transcript_read: "",
  transcripts_dir: "C:\\Reunioes",
  repos_cached: [],
  routines_list: [],
  alert_payload: [],
  reads_get: { feeds: [], items: [], fetched_at: 0 },
  gmail_summary: { unread: 0, important: [] },
  gmail_alerts_get: { on: false, codes: false },
  gdrive_list: { files: [], next: "" },
  contacts_list: { total: 0, items: [] },
  agenda_today: [],
};

const KNOWN = [
  "tasks", "notes", "clipboard", "agenda", "routines", "planner", "gtasks", "gmail", "gdrive", "contacts",
  "github", "gitlab", "status", "agents", "models", "activity", "weather", "map", "market", "system", "dev", "steam", "reads",
];

async function open(page: Page, fixed: Record<string, unknown> = {}, notes: Note[] = [], routines?: Routine[]) {
  await mockTauri(page, { hiddenTabs: [], knownTabs: KNOWN, notes, fixed: { ...EMPTY, ...fixed } });
  if (routines) await mockRoutines(page, routines);
  await page.goto("/");
  await expect(page.getByRole("tab", { name: "Tarefas" })).toHaveAttribute("aria-selected", "true");
}

async function searchFor(page: Page, query: string) {
  await page.keyboard.press("ControlOrMeta+K");
  const dialog = page.getByRole("dialog", { name: "busca global" });
  await dialog.getByRole("searchbox", { name: "busca global" }).fill(query);
  return dialog;
}

test("Enter opens the first task's details instead of a group header or a filter", async ({ page }) => {
  await open(page, {
    tasks_for_day: [task("t1", "Revisar relatório", { hora: "10:30", priority: "high" }), task("t2", "Relatório concluído", { done: true })],
  });
  const dialog = await searchFor(page, "relatório");
  await expect(dialog.getByRole("button", { name: "tarefas de hoje →" })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Revisar relatório", exact: true })).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('[data-task-details="t1"]')).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "buscar tarefas" })).toHaveValue("");

  const again = await searchFor(page, "relatório");
  await again.getByRole("button", { name: "Relatório concluído", exact: true }).click();
  await expect(page.locator('[data-task-details="t2"]')).toBeVisible();
});

test("clicking a note result opens that note in the editor", async ({ page }) => {
  await open(page, {}, [note("n1", "Ideias para o onboarding", "Checklist interativo"), note("n2", "Outra nota")]);
  const dialog = await searchFor(page, "onboarding");
  await dialog.getByRole("button", { name: "Ideias para o onboarding", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Notas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByPlaceholder("título")).toHaveValue("Ideias para o onboarding");
});

test("clicking a transcript result opens the viewer with the query highlighted", async ({ page }) => {
  await open(page, {
    transcripts_list: [{ name: "retro-da-sprint.md", modified_at: 1, size: 1, preview: "" }],
    transcript_read: "Retro da sprint 42 com o time",
  });
  const dialog = await searchFor(page, "retro");
  await dialog.getByRole("button", { name: "retro-da-sprint.md", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("tab", { name: "Agenda" })).toHaveAttribute("aria-selected", "true");
  const panel = page.getByRole("tabpanel");
  await expect(panel.getByText("retro-da-sprint.md", { exact: true })).toBeVisible();
  await expect(panel.locator("mark", { hasText: "Retro" })).toBeVisible();
});

test("clicking a clipboard result focuses that exact clip", async ({ page }) => {
  const clip = (id: string, preview: string, pinned = false) => ({
    id, preview, chars: preview.length, kept: preview.length, truncated: false, copied_at: 1, pinned,
  });
  await open(page, { clip_list: { items: [clip("c1", "Primeiro texto"), clip("c2", "Segundo boleto"), clip("c3", "Terceiro texto")], max_pinned: 100 } });
  const dialog = await searchFor(page, "boleto");
  await dialog.getByRole("button", { name: "Segundo boleto", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Clipboard" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-clip-id="c2"]')).toBeVisible();
  await expect(page.locator('[data-clip-id="c2"] [data-clip-copy]')).toBeFocused();
});

test("clicking an agenda event opens that event and its Meet link", async ({ page }) => {
  const meet = "https://meet.example.com/abc-defg-hij";
  await open(page, {
    agenda_today: [event("e1", "Revisão de arquitetura", { meet, location: "Sala Orion", description: "Pauta da reunião" })],
  });
  const dialog = await searchFor(page, "arquitetura");
  await dialog.getByRole("button", { name: "Revisão de arquitetura", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Agenda" })).toHaveAttribute("aria-selected", "true");
  const card = page.locator('[data-event-id="e1"]');
  await expect(card).toBeVisible();
  await expect(card.getByRole("button", { name: "abrir no Calendar" })).toBeVisible();
  await expect.poll(async () => (await calls(page)).find((c) => c.cmd === "open_link")?.args).toEqual({ url: meet });
});

test("widened local sources show five rows each and jump to their tab or panel", async ({ page }) => {
  await open(page, {
    routines_list: [{ series: "r1", title: "Rotina teste", steps: [] }],
    alert_payload: [event("a1", "Aviso teste")],
    reads_get: { feeds: [], items: [{ id: "rd1", title: "Leitura teste", source: "Blog", summary: "" }], fetched_at: 0 },
    gmail_summary: { unread: 1, important: [{ id: "m1", from: "ana@example.com", subject: "Mail teste", snippet: "", date: 1, link: "", unread: true, starred: false }] },
    gdrive_list: { files: [{ id: "d1", name: "Arquivo teste", kind: "doc", link: "", modified: "", starred: false, editor: "", folder: "", size: 0 }], next: "" },
    contacts_list: {
      total: 6,
      items: Array.from({ length: 6 }, (_, i) => ({
        id: `k${i}`, name: `Contato teste ${i}`, emails: [], phones: [], org: "", title: "", starred: false,
        link: "", nickname: "", department: "", birthday: null, addresses: [], urls: [], relations: [], note: "",
      })),
    },
  });
  const dialog = await searchFor(page, "teste");
  for (const label of ["rotinas →", "avisos →", "leituras →", "Gmail →", "Drive →", "contatos →"]) {
    await expect(dialog.getByRole("button", { name: label })).toBeVisible();
  }
  await expect(dialog.getByRole("button", { name: "Contato teste 0", exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Contato teste 4", exact: true })).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Contato teste 5", exact: true })).toHaveCount(0);
  await expect(dialog.getByRole("status")).toHaveText("");

  await dialog.getByRole("button", { name: "Contato teste 0", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Contatos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("searchbox", { name: "buscar contato" })).toHaveValue("teste");
  await expect(page.locator('[data-contact="k0"] button[aria-expanded]')).toHaveAttribute("aria-expanded", "true");

  const second = await searchFor(page, "teste");
  await second.getByRole("button", { name: "Mail teste", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Gmail" })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("searchbox", { name: "buscar no Gmail" })).toHaveValue("teste");
  await expect(page.locator('[data-gmail-mail="m1"]')).toHaveAttribute("data-selected", "true");

  const third = await searchFor(page, "teste");
  await third.getByRole("button", { name: "Aviso teste", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "notificações" })).toBeVisible();
  await expect(page.locator('[data-alert-id="a1"]')).toHaveAttribute("data-focused", "true");
});

test("exact item jumps cover routines, readings, Drive, contacts and alerts", async ({ page }) => {
  await open(
    page,
    {
      reads_get: READS.reads_get,
      gdrive_list: GOOGLE.gdrive_list,
      contacts_list: GOOGLE.contacts_list,
      alert_payload: [event("a1", "Álvaro aviso")],
    },
    [],
    ROUTINES,
  );

  const routines = await searchFor(page, "Encerrar");
  await routines.getByRole("button", { name: "Encerrar o expediente", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Rotinas" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-routine-id="r2"]')).toHaveAttribute("data-highlighted", "true");
  await expect(page.locator('[data-routine-id="r2"] button[aria-expanded]')).toHaveAttribute("aria-expanded", "true");

  const reads = await searchFor(page, "escrita");
  await reads.getByRole("button", { name: "Notas sobre escrita técnica curta", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Leituras" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-read="r2"]')).toHaveAttribute("data-highlighted", "true");

  const drive = await searchFor(page, "Kickoff");
  await drive.getByRole("button", { name: "Apresentação Kickoff Vértice", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Drive" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-drive-file="d3"]')).toHaveAttribute("data-highlighted", "true");

  const contacts = await searchFor(page, "Álvaro");
  await contacts.getByRole("button", { name: "Álvaro Teixeira", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Contatos" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-contact="c2"] button[aria-expanded]')).toHaveAttribute("aria-expanded", "true");

  const alerts = await searchFor(page, "alvaro");
  await alerts.getByRole("button", { name: "Álvaro aviso", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "notificações" })).toBeVisible();
  await expect(page.locator('[data-alert-id="a1"]')).toHaveAttribute("data-focused", "true");
});

test("clicking a task from another day opens its details in the planner", async ({ page }) => {
  const other = task("p1", "Preparar a retro", { day: "2026-10-07" });
  await open(page, { task_find: [other], tasks_range: [{ day: other.day, tasks: [other] }] });
  const dialog = await searchFor(page, "retro");
  await dialog.getByRole("button", { name: "Preparar a retro", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="p1"]')).toBeVisible();
});

test("clicking a task deferred to another month opens its details in the planner", async ({ page }) => {
  const other = task("p2", "Renovar o certificado", { day: "2026-12-18" });
  await open(page, { task_find: [other], tasks_range: [{ day: other.day, tasks: [other] }] });
  const dialog = await searchFor(page, "certificado");
  await dialog.getByRole("button", { name: "Renovar o certificado", exact: true }).click();
  await expect(page.getByRole("tab", { name: "Planejador" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-task-details="p2"]')).toBeVisible();
});
