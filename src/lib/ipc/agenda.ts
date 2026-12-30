import { invoke } from "@tauri-apps/api/core";
import type { Sender } from "./github";

export type TranscriptMeta = { name: string; modified_at: number; size: number; preview: string };
export type AgendaItem = {
  id: string;
  title: string;
  start: string;
  end: string;
  all_day: boolean;
  location: string;
  meet: string;
  link: string;
  // Only Google Calendar events carry these; task reminders leave them out.
  organizer?: string;
  /** For the organizer's photo: they are not always on the guest list. */
  organizer_email?: string;
  creator?: string;
  description?: string;
  /** The description with Google's tags, unfiltered: only `EventText` may draw it. Absent when it has none. */
  description_html?: string;
  guests?: number;
  attachments?: Attachment[];
  response?: Rsvp | "";
  attendees?: Guest[];
  /** Short state for alerts that aren't calendar events: a Status API indicator or a model's rank. */
  tag?: string;
  /** Who mentioned the user (GitHub/GitLab); `avatar` is a `data:` URL or empty. */
  sender?: Sender | null;
  /** Who opened the PR/MR the alert is about; here `avatar` is the forge's URL, to trade through `repoAvatars`. */
  author?: Sender | null;
  /** Name of the `.ics` calendar it came from; empty for the Google account. */
  calendar?: string;
  /** Who a birthday alert is about; Rust leaves it out of everything else. */
  people?: BirthdayPerson[];
};
/** `age` is the one being turned, null without a year in Google Contacts; `photo` is a Google URL for `contactPhotos`. */
export type BirthdayPerson = { name: string; nickname: string; phones: string[]; photo: string; age: number | null };
/** An `.ics` calendar the user follows; its address stays in Rust. `read_at` is 0 until the first reading. */
export type CalendarFeed = { id: string; name: string; host: string; on: boolean; read_at: number; error: string };
export type Rsvp = "accepted" | "declined" | "tentative" | "needsAction";
/** What the user can answer an invite with; "needsAction" is only Google's name for not having answered. */
export type RsvpAnswer = Exclude<Rsvp, "needsAction">;
export type Guest = { name: string; email: string; response: Rsvp | ""; organizer: boolean; optional: boolean; me: boolean };
export type Attachment = { title: string; url: string; mime: string };
export type GuestPhotos = { photos: Record<string, string>; needs_consent: boolean };
export type GeminiDoc = { meeting: string; start: string; title: string; url: string };

export const agendaApi = {
  transcriptsDir: () => invoke<string>("transcripts_dir"),
  transcriptsSetDir: (dir: string) => invoke<void>("transcripts_set_dir", { dir }),
  transcriptsList: (query: string) => invoke<TranscriptMeta[]>("transcripts_list", { query }),
  transcriptRead: (name: string) => invoke<string>("transcript_read", { name }),
  agendaToday: (timeMin: string, timeMax: string) =>
    invoke<AgendaItem[]>("agenda_today", { timeMin, timeMax }),
  geminiDocs: (timeMin: string, timeMax: string) => invoke<GeminiDoc[]>("gemini_docs", { timeMin, timeMax }),
  guestPhotos: (emails: string[]) => invoke<GuestPhotos>("guest_photos", { emails }),
  calendarsList: () => invoke<CalendarFeed[]>("calendars_list"),
  calendarsAdd: (url: string, name: string) => invoke<CalendarFeed[]>("calendars_add", { url, name }),
  calendarsShow: (id: string, on: boolean) => invoke<CalendarFeed[]>("calendars_show", { id, on }),
  calendarsRemove: (id: string) => invoke<CalendarFeed[]>("calendars_remove", { id }),
  agendaRespond: (eventId: string, answer: RsvpAnswer) => invoke<void>("agenda_respond", { eventId, answer }),
};
