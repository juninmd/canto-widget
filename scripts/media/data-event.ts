import type { AgendaItem, Guest, Rsvp, TranscriptMeta } from "../../src/lib/api";

const at = (day: number, h: number, m = 0) => new Date(2026, 9, day, h, m).toISOString();
const guest = (name: string, response: Rsvp, extra: Partial<Guest> = {}): Guest => ({ name, email: `${name.split(" ")[0]!.toLowerCase()}@example.com`, response, organizer: false, optional: false, me: false, ...extra });
const base = { all_day: false, location: "", meet: "https://meet.example.com/abc-defg-hij", link: "https://calendar.google.com/calendar/event?eid=demo" };

/** A drawn face: the real photos come from the directory of the company. */
export const face = (bg: string, skin: string, hair: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" fill="${bg}"/><path d="M10 19c-1-9 4-13 10-13s11 4 10 13v7H10z" fill="${hair}"/><circle cx="20" cy="18" r="7" fill="${skin}"/><path d="M13 15c3 0 6-1 8-4 1 3 3 4 6 4 0-5-3-8-7-8s-7 3-7 8z" fill="${hair}"/><path d="M6 42c0-9 6-14 14-14s14 5 14 14z" fill="#fff"/></svg>`)}`;
const PHOTOS = {
  "ana@example.com": face("#7dd3fc", "#f2c9a5", "#3b2415"),
  "marina@example.com": face("#fcd34d", "#c98e62", "#1d1512"),
  "renata@example.com": face("#c4b5fd", "#e9b996", "#7a2f16"),
  "bruno@example.com": face("#86efac", "#d9a47c", "#2a1a10"),
};

export const REVIEW: AgendaItem = {
  ...base, id: "evt-arch", title: "Revisão de arquitetura", start: at(9, 14), end: at(9, 15), location: "Sala Orion, 3º andar", organizer: "Ana Souza", guests: 9, response: "accepted",
  description: "Pauta",
  description_html: '<b>Pauta</b><ol><li>Decisão sobre a <b>fila de eventos</b></li><li>Plano de migração do banco</li><li>Quem cuida do rollback</li></ol>Leiam antes: <a href="https://docs.example.com/fila">comparação das filas</a>',
  attachments: [{ title: "Fila de eventos: comparação", url: "https://docs.example.com/a", mime: "" }, { title: "Custos por região", url: "https://docs.example.com/b", mime: "" }],
  attendees: [guest("Ana Souza", "accepted", { organizer: true }), guest("Você", "accepted", { me: true }), guest("Bruno Lima", "accepted"), guest("Carla Mendes", "accepted"), guest("Fábio Nunes", "accepted"), guest("Diego Rocha", "tentative"), guest("Elisa Prado", "needsAction"), guest("Gustavo Albuquerque Neto", "needsAction"), guest("Helena Castro", "declined", { optional: true })],
};
export const PLANNING: AgendaItem = {
  ...base, id: "invite:evt-plan", title: "Planejamento do trimestre", start: at(13, 10), end: at(13, 11, 30), organizer: "Marina Teles", guests: 5, response: "needsAction",
  description: "Vamos fechar as três metas do trimestre e quem cuida de cada uma.\n\nTragam os números de setembro.",
  attendees: [guest("Marina Teles", "accepted", { organizer: true }), guest("Você", "needsAction", { me: true }), guest("Bruno Lima", "accepted"), guest("Elisa Prado", "tentative"), guest("Rui Campos", "needsAction")],
};
const FIRST = ["Alice", "Bento", "Cecília", "Davi", "Emília", "Flávio", "Gabi", "Heitor", "Iara", "João", "Kátia", "Luís", "Mônica", "Nuno", "Olívia"];
const LAST = ["Barros", "Farias", "Dias", "Moura", "Porto", "Sena", "Torres", "Luz", "Melo", "Peixoto"];
/** 150 people, in the order Rust sends: the user first, then who accepted, who may come, who did not answer and who refused. */
const crowd = Array.from({ length: 148 }, (_, i) => guest(`${FIRST[i % 15]} ${LAST[Math.floor(i / 15)]}`, i < 97 ? "accepted" : i < 109 ? "tentative" : i < 138 ? "needsAction" : "declined", { email: `p${i}@example.com` }));
export const TOWN_HALL: AgendaItem = {
  ...base, id: "evt-all", title: "Apresentação mensal da empresa", start: at(9, 14), end: at(9, 14, 45), location: "Auditório", organizer: "Renata Alves", guests: 150, response: "accepted",
  description: "Resultados do mês, novidades do produto e perguntas no fim.",
  attendees: [guest("Renata Alves", "accepted", { organizer: true }), guest("Você", "accepted", { me: true }), ...crowd],
};
export const LUNCH: AgendaItem = { ...base, id: "evt-lunch", title: "Almoço com a Paula", start: at(9, 14), end: at(9, 15, 30), meet: "", location: "Rua das Laranjeiras, 210, Pinheiros", organizer: "Paula Reis", guests: 2, attendees: [guest("Paula Reis", "accepted", { organizer: true }), guest("Você", "accepted", { me: true })] };
export const FOCUS: AgendaItem = { ...base, id: "evt-focus", title: "Bloco de foco", start: at(9, 14), end: at(9, 16), meet: "" };

const transcript: TranscriptMeta = { name: "Revisão de arquitetura.txt", modified_at: new Date(2026, 9, 2, 15).getTime(), size: 900, preview: "Bruno mostrou o teste de carga: a fila atual perde mensagens acima de 4 mil por segundo. Ficou para esta semana escolher entre as duas opções. Ana pediu o custo por região antes de decidir." };
const note = { id: "n1", title: "Revisão de arquitetura · 02/10", body: "", tags: [], created_at: 1, updated_at: 1 };

/** What the pop-up asks for around an event. */
export const eventAnswers = (event: AgendaItem) => ({
  guest_photos: { photos: PHOTOS, needs_consent: false },
  notes_search: { total: 1, items: event === REVIEW ? [note] : [] },
  transcripts_list: event === REVIEW ? [transcript] : [],
  agenda_today: event === PLANNING ? [{ ...base, id: "evt-dentist", title: "Dentista", start: at(13, 11), end: at(13, 12), response: "accepted" }] : [],
});
