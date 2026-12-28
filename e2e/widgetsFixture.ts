import type { Page } from "@playwright/test";
import type { Widget, WidgetsConfig, WidgetsFeed } from "../src/lib/api";
import { agentsAt, asking } from "./agentsFixture";
import { mockTauri } from "./mock";

/** Fictitious content only (public repository). */
export const NOW = new Date(2026, 9, 9, 10, 6);
const at = (h: number, m: number) => new Date(2026, 9, 9, h, m).getTime();
const wave = (base: number, swing: number) => Array.from({ length: 24 }, (_, i) => base + Math.round(Math.sin(i / 2.2) * swing + ((i * 7) % 5)));

export const FEED: WidgetsFeed = {
  locked: false,
  now: {
    cpu: 23, memory: 61, disk: 48, network: [1_250_000, 84_000], gpu: 12, temp: 54, market: null, health: { down: 1, total: 4 },
    history: { cpu: wave(24, 9), memory: wave(58, 3), net_down: wave(900, 400) },
    weather: { temp: 20.2, condition: "rain" }, event: null,
    agenda: [
      { title: "Planejamento da sprint", start_ms: at(10, 11), place: "Sala Orion", meet: true },
      { title: "Conversa com o time de dados", start_ms: at(14, 0), place: "", meet: false },
      { title: "Revisão do trimestre", start_ms: at(16, 30), place: "Sala Vega", meet: false },
    ],
    music: { title: "Manhã de feira", artist: "Trio Exemplo", playing: true, next: true },
    agents: asking(agentsAt(NOW)), reviews: 3, battery: [57, false], tasks: 3, notices: 2,
  },
  slow: {
    tasks: [{ id: "t1", title: "Responder sobre a estimativa", at: "11:00" }, { id: "t2", title: "Revisar o texto da página de preços", at: null }],
    open_tasks: 5,
    clips: [{ id: "c1", text: "bun run dev -- --port 1430", image: false }, { id: "c2", text: "Obrigado! Fechamos na sexta.", image: false }],
    prs: [
      { reference: "aurora/loja#482", title: "Filtro por período nos relatórios", url: "https://github.com/aurora/loja/pull/482", draft: false, ci: "success" },
      { reference: "aurora/api#91", title: "Fila de envio com nova tentativa", url: "https://github.com/aurora/api/pull/91", draft: false, ci: "failure" },
    ],
    mail: { unread: 7, list: [{ from: "Loja Aurora", subject: "Seu pedido saiu para entrega", link: "https://mail.google.com/mail/u/0/#inbox/1" }] },
    hours: {
      city: "Curitiba", min: 14, max: 22, rain: 70, rain_from: "15:00",
      next: [["10:00", 20, 10], ["11:00", 21, 10], ["12:00", 22, 20], ["13:00", 22, 40], ["14:00", 21, 60]].map(([h, temp, rain]) => ({ at: String(h), temp: Number(temp), rain: Number(rain), condition: Number(rain) > 30 ? "rain" : "cloudy" })),
    },
    quotes: [{ symbol: "USDBRL=X", price: 5.12, change: 0.31, currency: "BRL" }, { symbol: "BTC-USD", price: 98_400, change: -1.2, currency: "USD" }],
    ports: [{ port: 3000, name: "node", project: "loja-web" }, { port: 5432, name: "postgres", project: "api-pedidos" }],
    docker: [{ name: "pedidos-db", up: true, health: "ok" }, { name: "pedidos-fila", up: true, health: "bad" }],
    git: [{ name: "loja-web", branch: "filtro-periodo", dirty: 4, ahead: 1, behind: 0 }, { name: "docs", branch: "main", dirty: 0, ahead: 0, behind: 0 }],
    ready: ["tasks", "clips", "prs", "gmail", "hours", "market", "ports", "docker", "git"],
    failed: [],
  },
  mains: [{ repo: "aurora/loja", running: false, broken: null }],
  alerts: [{ id: "a1", title: "Backup de ontem não terminou" }],
  mentions: 2,
};

export const widget = (over: Partial<Widget> = {}): Widget => ({
  id: "w1", context: "day", name: "", items: ["event", "agenda", "tasks"], format: "card", monitor: null, x: 0, y: 0, top: true,
  scale: 100, opacity: 100, locked: false, hover: true, hide_fullscreen: true, on: true, ...over,
});
export const config = (...widgets: Widget[]): WidgetsConfig => ({ current: "a", arrangements: [{ id: "a", name: "", widgets }] });

/** Answers the widgets' commands with a config that changes, as Rust does: each save comes back and rings `widgets-config`. */
export async function mockWidgets(page: Page, cfg: WidgetsConfig, over: { feed?: WidgetsFeed; supported?: boolean; monitors?: string[] } = {}): Promise<void> {
  await mockTauri(page, {
    hiddenTabs: [],
    knownTabs: ["tasks", "notes", "settings"],
    fixed: { "plugin:window|is_visible": true, widgets_feed: over.feed ?? FEED, strip_monitors: over.monitors ?? ["Monitor 1"] },
  });
  await page.addInitScript(
    ({ start, supported }) => {
      type Args = { config?: WidgetsConfig; widget?: Widget };
      type Loose = { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: Args) => Promise<unknown> }; __E2E_CALLS__: { cmd: string; args: unknown }[]; __E2E_EMIT__: (e: string, p: unknown) => void };
      const w = window as unknown as Loose;
      let saved: WidgetsConfig = JSON.parse(sessionStorage.getItem("e2e.widgets") ?? "null") ?? start;
      let peek = false;
      const answer = (next: WidgetsConfig) => {
        saved = next;
        sessionStorage.setItem("e2e.widgets", JSON.stringify(next));
        setTimeout(() => w.__E2E_EMIT__("widgets-config", next));
        return next;
      };
      const rest = w.__TAURI_INTERNALS__.invoke;
      const own: Record<string, (a: Args) => unknown> = {
        widgets_get: () => ({ config: saved, supported, peek, home: "Monitor 1" }),
        widgets_set: (a) => answer(a.config!),
        widget_set: (a) => answer({ ...saved, arrangements: saved.arrangements.map((s) => ({ ...s, widgets: s.widgets.map((x) => (x.id === a.widget!.id ? a.widget! : x)) })) }),
        widgets_peek: () => (peek = !peek),
      };
      w.__TAURI_INTERNALS__.invoke = async (cmd, args = {}) => {
        if (!(cmd in own)) return rest(cmd, args);
        w.__E2E_CALLS__.push({ cmd, args });
        return own[cmd](args);
      };
    },
    { start: cfg, supported: over.supported ?? true },
  );
  await page.clock.setFixedTime(NOW);
}
