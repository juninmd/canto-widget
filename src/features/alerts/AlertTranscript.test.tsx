import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, render, waitFor } from "@testing-library/react";
import type { AgendaItem } from "../../lib/api";
import type { TranscriptMeta } from "../../lib/ipc/agenda";

let transcripts: TranscriptMeta[] = [];

mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string) => Promise.resolve(cmd === "transcripts_list" ? transcripts : null),
}));
mock.module("@tauri-apps/api/event", () => ({
  emit: () => Promise.resolve(),
  listen: () => Promise.resolve(() => {}),
}));

const { default: AlertTranscript } = await import("./AlertTranscript");

const base = { end: "", all_day: false, location: "", meet: "", link: "", start: new Date().toISOString() };
const event: AgendaItem = { ...base, id: "evt-1", title: "Daily", description: "", organizer: "", tag: "" };

function transcript(preview: string): TranscriptMeta {
  return { name: "daily.md", modified_at: Date.now(), size: preview.length, preview };
}

beforeEach(() => {
  transcripts = [];
});

afterEach(() => {
  cleanup();
});

// Raw preview is 300 chars but collapses to 200: the text is shown whole, so no ellipsis.
test("no ellipsis when the collapsed preview fits, even if the raw one is longer", async () => {
  transcripts = [transcript("x".repeat(200) + "\n".repeat(100))];
  const { container } = render(<AlertTranscript event={event} />);
  await waitFor(() => expect(container.querySelector("[data-transcript]") !== null).toBe(true));
  expect(container.textContent?.includes("…") ?? false).toBe(false);
});

test("ellipsis when the collapsed preview is cut", async () => {
  transcripts = [transcript("y".repeat(400))];
  const { container } = render(<AlertTranscript event={event} />);
  await waitFor(() => expect(container.querySelector("[data-transcript]") !== null).toBe(true));
  expect(container.textContent?.includes("…") ?? false).toBe(true);
});
