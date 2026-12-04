import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { cleanup, render, waitFor, within } from "@testing-library/react";
import type { PrBackend } from "./prApi";

mock.module("@tauri-apps/api/core", () => ({
  invoke: () => Promise.resolve(null),
}));

const { default: PrMarkdown } = await import("./PrMarkdown");
const { clearPrImages } = await import("./PrImage");
const { loadMarkdown } = await import("../../lib/markdown");
await loadMarkdown();

/** Each picture resolves to data that names its source, so a stale picture is visible in the img src. */
const back = { url: "https://github.com/acme/atlas/pull/7", image: (src: string) => Promise.resolve(`data:${src}`) } as unknown as PrBackend;

beforeEach(() => clearPrImages());
afterEach(() => cleanup());

test("a PR body that changes its picture at the same position shows the new picture", async () => {
  // u2 is already cached (an earlier render loaded it), so PrImage gets no new fetch on the second src.
  const primed = render(<PrMarkdown back={back} text="![b](u2)" />);
  await waitFor(() => expect(primed.container.querySelector("img")?.getAttribute("src")).toBe("data:u2"));
  primed.unmount();

  const view = render(<PrMarkdown back={back} text="![a](u1)" />);
  await waitFor(() => expect(within(view.container).getByAltText("a").getAttribute("src")).toBe("data:u1"));

  view.rerender(<PrMarkdown back={back} text="![b](u2)" />);
  await waitFor(() => expect(within(view.container).getByAltText("b").getAttribute("src")).toBe("data:u2"));
});
