import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { AgendaItem, Guest, Rsvp, TranscriptMeta } from "../../lib/api";

const sent: { cmd: string; args: Record<string, unknown> }[] = [];
const answers: Record<string, unknown> = {};
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    sent.push({ cmd, args: args ?? {} });
    const answer = answers[cmd] ?? null;
    return answer instanceof Error ? Promise.reject(answer.message) : Promise.resolve(answer);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ emit: () => Promise.resolve(), listen: () => Promise.resolve(() => {}) }));

const { default: EventAlert } = await import("./EventAlert");
const { NoteButton, recentTranscript, useMeetingPrep } = await import("./meetingPrep");

const guest = (name: string, response: Rsvp, over: Partial<Guest> = {}): Guest => ({ name, email: `${name.toLowerCase().replace(/\W+/g, ".")}@example.com`, response, organizer: false, optional: false, me: false, ...over });
const inAnHour = Date.now() + 3_600_000;
const meeting: AgendaItem = { id: "e1", title: "Revisão", start: new Date(inAnHour).toISOString(), end: new Date(inAnHour + 3_600_000).toISOString(), all_day: false, location: "", meet: "", link: "" };

function Card({ event }: { event: AgendaItem }) {
  const prep = useMeetingPrep(event.id.startsWith("invite:") ? null : event);
  return (
    <>
      <EventAlert event={event} prep={prep} />
      <NoteButton prep={prep} crowded={false} />
    </>
  );
}
const show = (event: AgendaItem) => act(async () => void render(<Card event={event} />));
const opened = () => sent.filter((c) => c.cmd === "open_link").map((c) => c.args.url);
const asked = () => sent.filter((c) => c.cmd === "guest_photos").map((c) => c.args.emails as string[]);

beforeEach(() => {
  sent.length = 0;
  for (const key of Object.keys(answers)) delete answers[key];
});
afterEach(cleanup);

test("the organizer is at the top with the photo, never repeated among the guests", async () => {
  answers.guest_photos = { photos: { "ana@example.com": "data:image/png;base64,AAAA" }, needs_consent: false };
  await show({ ...meeting, organizer: "Ana", attendees: [guest("Ana", "accepted", { organizer: true }), guest("Bruno", "tentative")], guests: 2 });
  const header = document.querySelector("header")!;
  expect(header.textContent).toContain("Ana organiza");
  expect(header.querySelector("img")?.getAttribute("src")).toBe("data:image/png;base64,AAAA");
  expect(screen.getAllByRole("listitem").map((el) => el.textContent)).toEqual([expect.stringContaining("Bruno")]);
});

test("an organizer who is not on the guest list still gets the photo from their address", async () => {
  await show({ ...meeting, organizer: "Ana", organizer_email: "ana@example.com" });
  expect(asked()).toEqual([["ana@example.com"]]);
});

test("a meeting of 150 opens the whole list, narrows by answer and never asks for more than 50 faces", async () => {
  const many = Array.from({ length: 150 }, (_, i) => guest(`Pessoa ${i}`, i < 100 ? "accepted" : i < 130 ? "needsAction" : "declined"));
  await show({ ...meeting, attendees: many, guests: 180 });
  expect(screen.getAllByRole("listitem").length).toBeLessThan(150);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: /mostrar mais \d+ convidados/ })));
  expect(screen.getAllByRole("listitem").length).toBe(150);
  expect(screen.getByText("+30 não listados")).toBeTruthy();
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: /recusou 20/ })));
  expect(screen.getAllByRole("listitem").length).toBe(20);
  expect(Math.max(...asked().map((a) => a.length))).toBe(50);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "mostrar menos" })));
  expect(screen.getAllByRole("listitem").length).toBeGreaterThan(20);
});

test("Google's formatting is kept, its links open outside and nothing it carries runs", async () => {
  const html = '<b>Pauta</b><ul><li>Fila</li></ul><a href="https://docs.example.com/a">doc</a> <a href="javascript:alert(1)">mau</a><script>x()</script><img src="https://x.example.com/p.png" onerror="x()"> veja https://loose.example.com/b.';
  await show({ ...meeting, description: "Pauta", description_html: html });
  const box = screen.getByRole("region", { name: "pauta" });
  expect(box.querySelector("b")?.textContent).toBe("Pauta");
  expect(box.querySelector("li")?.textContent).toBe("Fila");
  expect(box.querySelector("script, img") === null).toBe(true);
  expect([...box.querySelectorAll("a")].map((a) => a.getAttribute("href"))).toEqual(["https://docs.example.com/a", "https://loose.example.com/b"]);
  box.querySelectorAll("a").forEach((a) => fireEvent.click(a));
  expect(opened()).toEqual(["https://docs.example.com/a", "https://loose.example.com/b"]);
});

test("line breaks typed in Google stay when the text has no blocks", async () => {
  const { withBreaks } = await import("./EventText");
  expect(withBreaks("<b>a</b>\nb")).toBe("<b>a</b><br>b");
  expect(withBreaks("<p>a</p>\n<p>b</p>")).toBe("<p>a</p>\n<p>b</p>");
});

test("an event with only a title has no empty box", async () => {
  await show(meeting);
  expect(document.querySelector("[data-desc-box], [data-guests]") === null).toBe(true);
});

test("the place opens the map", async () => {
  await show({ ...meeting, location: "Sala Orion" });
  fireEvent.click(screen.getByRole("button", { name: "Sala Orion" }));
  expect(opened()).toEqual(["https://www.google.com/maps/search/?api=1&query=Sala%20Orion"]);
});

test("an invite says what it clashes with; a meeting never asks", async () => {
  answers.agenda_today = [{ ...meeting, id: "e7", title: "Dentista" }, { ...meeting, id: "e8", title: "Almoço" }];
  await show({ ...meeting, id: "invite:e1" });
  expect(document.querySelector("[data-clash]")!.textContent).toMatch(/Você já tem Dentista das .* e mais 1/);
  cleanup();
  sent.length = 0;
  await show(meeting);
  expect(sent.some((c) => c.cmd === "agenda_today")).toBe(false);
});

test("an agenda that can't be read leaves the invite without the warning", async () => {
  answers.agenda_today = new Error("cofre bloqueado");
  await show({ ...meeting, id: "invite:e1" });
  expect(document.querySelector("[data-clash]") === null).toBe(true);
});

test("a failed note save says why and leaves the button available", async () => {
  answers.notes_search = { total: 0, items: [] };
  answers.note_save = new Error("cofre bloqueado");
  await show(meeting);
  const create = () => screen.getByRole("button", { name: "criar nota da reunião" });
  await act(async () => void fireEvent.click(create()));
  expect(screen.getByRole("alert").textContent).toBe("cofre bloqueado");
  expect(create().hasAttribute("disabled")).toBe(false);
});

const transcript = (preview: string, age = 0): TranscriptMeta => ({ name: "daily.md", modified_at: Date.now() - age * 86_400_000, size: 1, preview });
async function excerpt(preview: string) {
  answers.transcripts_list = [transcript(preview)];
  await show(meeting);
  return document.querySelector("[data-transcript]")!.textContent!;
}

test("the last transcript is cut only when it is long, and never through an emoji", async () => {
  expect(await excerpt("x".repeat(200) + "\n".repeat(100))).toBe("x".repeat(200));
  cleanup();
  const cut = await excerpt("a".repeat(279) + "😀" + "b".repeat(50));
  expect(cut).toBe(`${"a".repeat(279)}😀…`);
});

test("a transcript older than a month is not the last time", () => {
  expect(recentTranscript([transcript("velha", 90)])).toBeNull();
  expect(recentTranscript([transcript("a", 5), transcript("b", 2)])?.preview).toBe("b");
});
