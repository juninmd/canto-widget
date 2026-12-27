import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { StripTrack } from "../../lib/api";

const calls: unknown[] = [];
let refuse = false;
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: unknown) => {
    calls.push([cmd, args]);
    return refuse ? Promise.reject("o programa de música não respondeu") : Promise.resolve(null);
  },
}));
const { MusicControls, MusicTitle } = await import("./StripMusic");

const track = (over: Partial<StripTrack> = {}): StripTrack => ({ title: "Faixa", artist: "Banda", playing: true, next: true, ...over });
beforeEach(() => {
  calls.length = 0;
  refuse = false;
});
afterEach(cleanup);
const click = (name: string) => act(async () => void fireEvent.click(screen.getByRole("button", { name })));

test("pause and skip ask the system, each for its own thing", async () => {
  render(<MusicControls track={track()} />);
  await click("Pausar");
  await click("Próxima faixa");
  expect(calls).toEqual([["strip_music", { act: "toggle" }], ["strip_music", { act: "next" }]]);
});

test("a paused track offers to go on, and a player that can't skip has no button for it", () => {
  render(<MusicControls track={track({ playing: false, next: false })} />);
  expect(screen.getAllByRole("button").map((b) => b.getAttribute("aria-label"))).toEqual(["Continuar"]);
});

test("a player that refuses leaves the buttons usable", async () => {
  refuse = true;
  render(<MusicControls track={track()} />);
  await click("Pausar");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Pausar" }).disabled).toBe(false);
});

test("privacy mode blurs the title and the artist", () => {
  render(<MusicTitle track={track()} privacy />);
  for (const text of ["Faixa", "Banda"]) expect(screen.getByText(text).className).toContain("blur-sm");
});
