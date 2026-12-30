import type { Page } from "@playwright/test";

export type MockTask = { id: string; title: string; done: boolean; day: string; created_at: number; updated_at: number; hora?: string | null; repetir?: unknown; estimate_min?: number; paused?: boolean };
export type MockStatus = { id: string; label: string; items: { title: string; link: string; published_at: number }[]; error: string | null };
export type MockNote = {
  id: string; title: string; body: string; tags: string[]; created_at: number; updated_at: number;
  fixada?: boolean; link?: { kind: "task" | "event"; id: string; label: string } | null;
};
export type MockOptions = {
  unlocked?: boolean;
  hiddenTabs?: string[];
  statuses?: MockStatus[];
  language?: string | null;
  notes?: MockNote[];
  /** Sealed note images by id, as the data URLs `note_image_get` returns. */
  images?: Record<string, string>;
  /** What `models_get` answers; defaults to an empty list. */
  models?: Record<string, unknown>;
  /** What `steam_status` answers; the lists go through `fixed`. */
  steam?: Record<string, unknown>;
  /** Tabs the saved hidden list already knew about (`canto.knownTabs`), so new tabs aren't auto-hidden. */
  knownTabs?: string[];
  /** Fixed answers for commands the defaults do not cover, by command name. */
  fixed?: Record<string, unknown>;
};
export type Call = { cmd: string; args: Record<string, unknown> };

/** Stands in for the Tauri runtime so the real UI runs in plain Chromium; tasks survive reloads via sessionStorage. */
export async function mockTauri(page: Page, opts: MockOptions = {}) {
  await page.addInitScript((o: MockOptions) => {
    localStorage.setItem("canto.onboarding.visto", "1");
    // Assertions default to pt-BR; `null` leaves the choice on "auto" (Chromium reports en-US). Only the first
    // load sets it, so a reload keeps whatever the page chose.
    if (o.language !== null && localStorage.getItem("canto.language") === null) {
      localStorage.setItem("canto.language", o.language ?? "pt-BR");
    }
    if (o.hiddenTabs) localStorage.setItem("canto.hiddenTabs", JSON.stringify(o.hiddenTabs));
    if (o.knownTabs) localStorage.setItem("canto.knownTabs", JSON.stringify(o.knownTabs));
    const calls: Call[] = [], tasks = (): MockTask[] => JSON.parse(sessionStorage.getItem("e2e.tasks") ?? "[]");
    const save = (list: MockTask[]) => sessionStorage.setItem("e2e.tasks", JSON.stringify(list));
    const noteList = (o.notes ?? []).map((note) => ({ ...note }));
    const fixed: Record<string, unknown> = {
      vault_status: { exists: true, unlocked: o.unlocked ?? true },
      api_status: o.statuses ?? [],
      clip_list: { items: [], max_pinned: 100 },
      agenda_today: [],
      // Rust always answers these with an object; null would crash the tabs, not test them.
      github_status: { connected: false, login: "", source: "", device_flow: false },
      drive_status: { configured: false, connected: false, email: "" },
      activity_status: { supported: true, enabled: false },
      autostart_status: false,
      review_alerts_get: false,
      fullscreen_hold_get: false,
      my_pr_alerts_get: { ci: false, stalled: false, stalled_hours: 48, mentions: false, others_prs: true },
      models_get: o.models ?? { alerts: false, models: [], total: 0, fetched_at: 0, next_fetch_at: 0, throttled: false, error: null },
      market_get: { quotes: [], fetched_at: 0, error: null },
      steam_status: o.steam ?? { configured: false, steamid: "", has_key: false, name: "", region: "br", watching: false },
      ...o.fixed,
    };
    let pending = Array.isArray(fixed.alert_payload) ? [...(fixed.alert_payload as { id: string }[])] : null;
    const resolved: { item: unknown; outcome: string; at: number }[] = [];
    let callbackId = 1;
    const callbacks = new Map<number, (e: unknown) => void>();
    const listeners = new Map<string, number>();
    const w = window as unknown as Record<string, unknown>;
    w.__E2E_CALLS__ = calls;
    // Lets a test ring a Rust-side event (like the alert overlay) once the app has subscribed to it.
    w.__E2E_EMIT__ = (event: string, payload: unknown = null) => {
      const id = listeners.get(event);
      if (id !== undefined) callbacks.get(id)?.({ event, id, payload });
    };
    w.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener() {} };
    w.__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
      transformCallback: (cb: (e: unknown) => void) => {
        callbacks.set(callbackId, cb);
        return callbackId++;
      },
      unregisterCallback() {},
      invoke: async (cmd: string, args: Record<string, unknown> = {}) => {
        calls.push({ cmd, args });
        // Rust drops a closed alert and logs it; a static answer would bring it straight back on the next read.
        if (cmd === "alert_close" && pending) {
          const gone = pending.find((e) => e.id === args.id);
          pending = pending.filter((e) => e.id !== args.id);
          if (gone) resolved.unshift({ item: gone, outcome: String(args.outcome ?? "closed"), at: Date.now() });
          return null;
        }
        // A snooze takes the alert out of the queue until it rings again, like in Rust.
        if (cmd === "alert_snooze" && pending) {
          const gone = pending.find((e) => e.id === args.id);
          pending = pending.filter((e) => e.id !== args.id);
          if (gone) resolved.unshift({ item: gone, outcome: "snoozed", at: Date.now() });
          return null;
        }
        if (cmd === "alert_close_all" && pending) {
          // Rust drains the whole queue and logs each one; the mock has to do the same, or the closed
          // alerts would come back on the next read and the e2e would prove nothing.
          for (const gone of pending) resolved.unshift({ item: gone, outcome: String(args.outcome ?? "closed"), at: Date.now() });
          pending = [];
          return null;
        }
        if ((cmd === "alert_payload" || cmd === "alert_settle") && pending) return pending;
        if (cmd === "alert_log") return resolved;
        if (cmd === "notes_search") return { total: noteList.length, items: noteList };
        if (cmd === "note_save") {
          const now = Date.now();
          const id = typeof args.id === "string" && args.id ? args.id : `n${now}${noteList.length}`;
          const existing = noteList.find((n) => n.id === id);
          const saved = {
            ...existing,
            id,
            title: String(args.title ?? ""),
            body: String(args.body ?? ""),
            tags: Array.isArray(args.tags) ? args.tags.map(String) : [],
            created_at: existing?.created_at ?? now,
            updated_at: now,
            link: (args.link as MockNote["link"] | undefined) ?? null,
          };
          if (existing) Object.assign(existing, saved);
          else noteList.unshift(saved);
          return saved;
        }
        if (cmd in fixed) return fixed[cmd];
        // Like a fresh install: no Google login, so the Google Tasks section stays out of the Tasks tab.
        if (cmd === "gtasks_list" || cmd === "gmail_summary") return Promise.reject("entre com o Google para ver a agenda");
        if (cmd === "note_image_get") return o.images?.[String(args.id)] ?? Promise.reject("imagem indisponível");
        if (cmd === "note_image_save") return "e2e0";
        if (cmd === "tasks_for_day") return tasks().filter((t) => t.day === args.day);
        if (cmd === "task_find") {
          const q = String(args.query ?? "").trim(), lim = Math.min(Number(args.limit ?? 5), 25);
          const f = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
          if (!q || lim <= 0) return [];
          return tasks().filter((t) => !(t.paused && !t.done) && (t.id === q || f(t.title).includes(f(q))))
            .sort((a, b) => Number(b.id === q) - Number(a.id === q) || a.day.localeCompare(b.day) || a.created_at - b.created_at)
            .slice(0, lim);
        }
        if (cmd === "tasks_range") {
          const from = String(args.fromDay ?? "");
          const to = String(args.toDay ?? "");
          const all = tasks();
          const [y, m, d] = from.split("-").map(Number);
          const out: { day: string; tasks: MockTask[] }[] = [];
          for (let i = 0; i < 31; i++) {
            const dt = new Date(y, m - 1, d + i);
            const p = (n: number) => String(n).padStart(2, "0");
            const day = `${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
            out.push({ day, tasks: all.filter((t) => t.day === day) });
            if (day >= to) break;
          }
          return out;
        }
        if (cmd === "task_move_day") {
          const all = tasks();
          const next = all.map((t) => (t.id === args.id ? { ...t, day: String(args.day), updated_at: Date.now() } : t));
          save(next);
          return null;
        }
        if (cmd === "task_set_schedule")
          return save(tasks().map((t) => (t.id === args.id ? { ...t, hora: args.time as string | null, repetir: args.repeat ?? null, updated_at: Date.now() } : t))), null;
        if (cmd === "task_add") {
          const now = Date.now();
          const task = { id: `t${now}`, title: String(args.title), done: false, day: String(args.day), created_at: now, updated_at: now };
          save([...tasks(), task]);
          return task;
        }
        if (cmd === "plugin:event|listen") {
          listeners.set(String(args.event), Number(args.handler));
          return callbackId;
        }
        if (cmd.startsWith("plugin:")) return null;
        if (/(_list|_search|_reminders|agenda)$/.test(cmd)) return [];
        return null;
      },
    };
  }, opts);
}

/** Opens a tab by name: straight from the bar, or from the "mais" menu when the window is too narrow for it. */
export async function goTab(page: Page, name: string) {
  await page.getByRole("tablist").first().waitFor();
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), tab = page.getByRole("tab", { name: new RegExp(`^${escaped}(?: pendências: \\d+)?$`) });
  if ((await tab.count()) > 0) return tab.click();
  await page.getByRole("button", { name: /^mais/ }).click();
  await page.getByRole("menuitem", { name: new RegExp(`^${escaped}`) }).click();
}
export async function calls(page: Page): Promise<Call[]> {
  return page.evaluate(() => (window as unknown as { __E2E_CALLS__: Call[] }).__E2E_CALLS__);
}

/** With Ajustes open, picks one of its tabs and, on a long one, the page. */
export async function goSettings(page: Page, tab: string, part?: string) {
  await page.getByRole("tablist", { name: "Seções dos ajustes" }).getByRole("tab", { name: tab, exact: true }).click();
  if (part) await page.getByRole("tablist", { name: `Partes de ${tab}` }).getByRole("tab", { name: part, exact: true }).click();
}
