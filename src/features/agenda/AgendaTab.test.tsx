import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import type { Agenda } from "./useAgenda";

const opened: string[] = [];
const windows: string[] = [];
let dayItems: unknown[] = [];
let dayTasks: unknown[] = [];
const dayResponses: Array<Promise<unknown[]>> = [];
const photoCalls: string[][] = [];
let photos: unknown = null;
mock.module("@tauri-apps/api/event", () => ({ listen: () => Promise.resolve(() => {}) }));
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, a?: { url?: string; emails?: string[]; timeMin?: string }) => {
    if (cmd === "agenda_today") {
      windows.push(a?.timeMin ?? "");
      return dayResponses.shift() ?? Promise.resolve(dayItems);
    }
    if (cmd === "open_link" && a?.url) opened.push(a.url);
    if (cmd === "tasks_for_day") return Promise.resolve(dayTasks);
    if (cmd === "guest_photos") {
      photoCalls.push(a?.emails ?? []);
      return Promise.resolve(photos);
    }
    return Promise.resolve(null);
  },
}));

const { default: AgendaTab } = await import("./AgendaTab");
const { savePicked } = await import("./agendaPicked");

const notes = { title: "Anotações do Gemini", url: "https://docs.google.com/document/d/abc", mime: "" };

const planning: AgendaItem = {
  id: "e1",
  title: "Planejamento da sprint",
  start: "2026-09-18T17:00:00Z",
  end: "2026-09-18T18:00:00Z",
  all_day: false,
  location: "Sala Orion",
  meet: "",
  link: "https://calendar.google.com/event?eid=abc",
  organizer: "Ana Souza",
  creator: "Bruno Lima",
  guests: 6,
  description: "Pauta:\nRiscos & prazos",
  attachments: [notes],
  response: "tentative",
  attendees: [
    { name: "Ana Souza", email: "ana@example.com", response: "accepted", organizer: true, optional: false, me: false },
    { name: "Eu", email: "eu@example.com", response: "tentative", organizer: false, optional: false, me: true },
    { name: "Caio Dias", email: "caio@example.com", response: "declined", organizer: false, optional: true, me: false },
  ],
};

function agenda(over: Partial<Agenda>): Agenda {
  return { items: [], loading: false, error: "", reload: () => Promise.resolve(), ...over };
}

beforeEach(() => {
  opened.length = 0;
  windows.length = 0;
  dayItems = [];
  dayTasks = [];
  dayResponses.length = 0;
  photoCalls.length = 0;
  photos = null;
});
afterEach(() => {
  cleanup();
  savePicked(null);
});

test("an event opens its details on click and closes on a second click", async () => {
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  const card = screen.getByRole("button", { name: /Planejamento da sprint/ });
  expect(card.getAttribute("aria-expanded")).toBe("false");
  expect(screen.queryByText(/organizado por/)).toBeNull();
  fireEvent.click(card);
  expect(card.getAttribute("aria-expanded")).toBe("true");
  expect(screen.getByText("organizado por Ana Souza · criado por Bruno Lima · 6 convidados")).toBeTruthy();
  expect(screen.getByText(/Riscos & prazos/)).toBeTruthy();
  fireEvent.click(card);
  expect(screen.queryByText(/organizado por/)).toBeNull();
});

test("attached Gemini notes and the Calendar page open in the browser", async () => {
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "📄 Anotações do Gemini" }));
    fireEvent.click(screen.getByRole("button", { name: "abrir no Calendar" }));
  });
  expect(opened).toEqual([notes.url, planning.link]);
});

test("the first load shows a busy skeleton, not the empty-agenda message", () => {
  render(<AgendaTab agenda={agenda({ loading: true })} onError={() => {}} />);
  // Sonido's Skeleton announces through a hidden live region (role=status), not through aria-label.
  expect(screen.getByRole("status").textContent).toContain("carregando a agenda");
  expect(screen.queryByText(/nenhum evento hoje/)).toBeNull();
});

test("the card shows my answer as a badge and the details list each guest with theirs", () => {
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  expect(screen.getByText("você talvez vá")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  const list = screen.getByRole("region", { name: "Convidados" });
  expect(list.textContent).toContain("1 sim · 1 não · 1 talvez · 0 aguardando");
  const card = (name: string) => screen.getByText(name).closest("li")!;
  expect(list.querySelector("ul")?.className).toContain("grid-cols-2");
  expect(card("Ana Souza").textContent).toContain("organizador");
  expect(card("Caio Dias").textContent).toContain("opcional");
  expect(list.querySelector('[data-response="declined"]')?.textContent).toContain("recusou");
  expect(list.textContent).toContain("+3 não listados");
  expect(screen.getAllByText("AS").length).toBe(2);
});

test("an event I'm not invited to shows no badge nor guest list", () => {
  render(<AgendaTab agenda={agenda({ items: [{ ...planning, response: "", attendees: [] }] })} onError={() => {}} />);
  expect(screen.queryByText(/você aceitou|você recusou|você talvez vá|sem resposta sua/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  expect(screen.queryByRole("region", { name: "Convidados" })).toBeNull();
});

test("directory photos replace the initials once the details open; others keep their initials", async () => {
  photos = { photos: { "ana@example.com": "data:image/png;base64,QU5B" }, needs_consent: false };
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  expect(photoCalls, "nothing is fetched while the card is closed").toEqual([]);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  });
  expect(photoCalls).toEqual([["ana@example.com", "eu@example.com", "caio@example.com"]]);
  const list = screen.getByRole("region", { name: "Convidados" });
  expect(list.querySelector("img")?.getAttribute("src")).toBe("data:image/png;base64,QU5B");
  expect(screen.getByText("CD"), "no photo: initials").toBeTruthy();
  expect(screen.queryByText(/desconecte e conecte de novo/)).toBeNull();
});

test("a remote URL is never rendered as a photo", async () => {
  photos = { photos: { "ana@example.com": "https://lh3.googleusercontent.com/a/x" }, needs_consent: false };
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  });
  expect(document.querySelector("img")).toBeNull();
});

test("a Google connection without the directory scope suggests reconnecting", async () => {
  photos = { photos: {}, needs_consent: true };
  render(<AgendaTab agenda={agenda({ items: [planning] })} onError={() => {}} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: /Planejamento da sprint/ }));
  });
  expect(screen.getByText("para ver as fotos dos colegas, desconecte e conecte de novo o Google em Ajustes")).toBeTruthy();
});

test("the top line shows the next free time and overlapping cards carry a conflict badge", () => {
  const at = (hm: string) => new Date(`2026-09-09T${hm}:00`).toISOString();
  const ev = (id: string, title: string, start: string, end: string): AgendaItem => ({
    ...planning,
    id,
    title,
    start: at(start),
    end: at(end),
    response: "accepted",
    attendees: [],
  });
  const items = [ev("a", "Daily", "09:00", "10:00"), ev("b", "1:1 com Ana", "09:30", "10:30"), ev("c", "Revisão", "11:00", "12:00")];
  render(<AgendaTab agenda={agenda({ items })} onError={() => {}} now={() => new Date(at("09:15"))} />);
  expect(screen.getByRole("status").textContent).toBe("próximo tempo livre: 10:30–11:00 (30 min)");
  const daily = screen.getByRole("button", { name: /^Daily/ });
  expect(daily.textContent).toContain("conflito: conflita com: 1:1 com Ana");
  expect(daily.querySelector('[title="conflita com: 1:1 com Ana"]')).toBeTruthy();
  expect(screen.getByRole("button", { name: /^Revisão/ }).textContent).not.toContain("conflito");
});

test("privacy mode blurs event, task, place, conflict and all-day text while keeping times and counts", async () => {
  dayTasks = [{ id: "t9", title: "Enviar relatório", done: false, day: "2026-09-09", created_at: 0, updated_at: 0 }];
  const at = (hm: string) => new Date(`2026-09-09T${hm}:00`).toISOString();
  const ev = (id: string, title: string, start: string, end: string, extra: Partial<AgendaItem> = {}): AgendaItem => ({
    ...planning,
    id,
    title,
    start: at(start),
    end: at(end),
    response: "accepted",
    attendees: [],
    ...extra,
  });
  const items = [
    ev("a", "Daily", "09:00", "10:00", { location: "Sala Orion" }),
    ev("b", "1:1 com Ana", "09:30", "10:30"),
    { ...ev("c", "Home office", "00:00", "23:59"), all_day: true, start: "2026-09-09", end: "2026-09-10" },
  ];
  render(<AgendaTab agenda={agenda({ items })} privacy today="2026-09-09" onError={() => {}} now={() => new Date(at("09:15"))} />);
  await act(async () => {});
  expect(screen.getByRole("heading", { name: "Daily" }).className).toContain("blur-sm");
  expect(screen.getAllByText("09:00").every((el) => !el.className.includes("blur-sm"))).toBe(true);
  expect(screen.getAllByText("Sala Orion").every((el) => el.className.includes("blur-sm"))).toBe(true);
  expect(screen.getByText("Home office").className).toContain("blur-sm");
  expect(screen.getByText(/dia inteiro/).textContent).toContain("Home office");
  const daily = screen.getByRole("button", { name: /^Daily/ });
  expect(daily.textContent).not.toContain("conflita com");
  expect(daily.querySelector("[title]")).toBeNull();
  const taskEls = screen.getAllByText("Enviar relatório");
  expect(taskEls.length).toBeGreaterThan(0);
  expect(taskEls.every((el) => el.className.includes("blur-sm"))).toBe(true);
  expect(taskEls.every((el) => el.closest("button")?.getAttribute("title") == null)).toBe(true);
});

test("stepping back loads yesterday's events and hides the live-only bits", async () => {
  dayItems = [planning];
  render(<AgendaTab agenda={agenda({})} today="2026-09-18" onError={() => {}} />);
  expect(screen.getByText("Hoje", { selector: "[aria-live]" })).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Dia anterior" }));
  });
  expect(screen.getByText("Ontem")).toBeTruthy();
  expect(new Date(windows[0]).getDate()).toBe(17);
  expect(screen.getByRole("button", { name: /Planejamento da sprint/ })).toBeTruthy();
  expect(screen.queryByLabelText("agora")).toBeNull();
});

test("any date can be picked and 'hoje' returns to the live agenda", async () => {
  render(<AgendaTab agenda={agenda({ items: [planning] })} today="2026-09-18" onError={() => {}} />);
  await act(async () => {
    fireEvent.change(screen.getByLabelText("Escolher o dia da agenda"), { target: { value: "2026-10-05" } });
  });
  expect(new Date(windows[0]).getMonth()).toBe(9);
  expect(screen.getByText("nenhum evento neste dia.")).toBeTruthy();
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "hoje" }));
  });
  expect(screen.getByRole("button", { name: /Planejamento da sprint/ })).toBeTruthy();
});

test("switching days rapidly ignores a slower response from an earlier day", async () => {
  let resolveFirst!: (v: unknown[]) => void;
  let resolveSecond!: (v: unknown[]) => void;
  dayResponses.push(
    new Promise((r) => (resolveFirst = r)),
    new Promise((r) => (resolveSecond = r)),
  );
  render(<AgendaTab agenda={agenda({})} today="2026-09-18" onError={() => {}} />);
  fireEvent.change(screen.getByLabelText("Escolher o dia da agenda"), { target: { value: "2026-10-05" } });
  fireEvent.change(screen.getByLabelText("Escolher o dia da agenda"), { target: { value: "2026-10-06" } });
  await act(async () => {
    resolveSecond([{ ...planning, id: "fresh", title: "Fresh Oct 6 meeting" }]);
  });
  expect(screen.getByRole("button", { name: /Fresh Oct 6 meeting/ })).toBeTruthy();
  await act(async () => {
    resolveFirst([{ ...planning, id: "stale", title: "Stale Oct 5 meeting" }]);
  });
  expect(screen.queryByRole("button", { name: /Stale Oct 5 meeting/ })).toBeNull();
  expect(screen.getByRole("button", { name: /Fresh Oct 6 meeting/ })).toBeTruthy();
});
