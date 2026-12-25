import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import type { ClipItem } from "../../lib/api";

const PNG = "data:image/png;base64,iVBORw0KGgo=";
let answer: Promise<unknown> = Promise.resolve(PNG);
const calls: unknown[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args: unknown) => {
    calls.push([cmd, args]);
    return answer;
  },
}));

const { default: ClipCard } = await import("./ClipCard");
const { default: ClipPreview } = await import("./ClipPreview");

const shot: ClipItem = { id: "a1", preview: "", chars: 0, kept: 0, truncated: false, copied_at: Date.now(), pinned: false, image: { width: 1920, height: 1080, bytes: 348_160 } };
const nothing = () => {};
const card = (privacy = false) =>
  render(<ClipCard item={shot} copied={false} className="" privacy={privacy} onCopy={nothing} onCopyAs={nothing} onPin={nothing} onDelete={nothing} />);

beforeEach(() => {
  answer = Promise.resolve(PNG);
  calls.length = 0;
});
afterEach(cleanup);

test("an image card shows its thumbnail and its size, and offers no text rewrites", async () => {
  card();
  const img = (await screen.findByAltText("imagem 1920 × 1080")) as HTMLImageElement;
  expect(img.src).toBe(PNG);
  expect(calls).toEqual([["clip_thumb", { id: "a1" }]]);
  expect(screen.getByText(/1920 × 1080 · 340 KB/) !== null).toBe(true);
  expect(screen.queryByLabelText("copiar como") === null).toBe(true);
});

test("privacy mode blurs the thumbnail in the list and in the preview", async () => {
  card(true);
  expect((await screen.findByAltText("imagem 1920 × 1080")).className).toContain("blur-md");
  cleanup();
  render(<ClipPreview item={shot} privacy action={null} />);
  expect((await screen.findByAltText("imagem 1920 × 1080")).className).toContain("blur-md");
});

test("an image that no longer opens, or an answer that isn't one, reads as unavailable", async () => {
  answer = Promise.reject("imagem indisponível");
  card();
  await waitFor(() => expect(screen.queryByLabelText("imagem indisponível") !== null).toBe(true));
  cleanup();
  answer = Promise.resolve("https://example.com/x.png");
  card();
  await waitFor(() => expect(screen.queryByLabelText("imagem indisponível") !== null).toBe(true));
});
