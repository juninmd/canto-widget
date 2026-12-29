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

const gitlab = { ...back, forge: "gitlab" } as unknown as PrBackend;
const html = (text: string, from = back) => render(<PrMarkdown back={from} text={text} />).container.querySelector(".gh-md")!;

test("nothing that runs, styles or frames survives a hostile description", () => {
  const el = html(
    'antes <script>alert(1)</script><style>*{display:none}</style><iframe src="https://x.test"></iframe><svg onload="alert(1)"><circle/></svg>\n\n<b onclick="alert(1)" style="position:fixed" class="x" id="y">negrito</b>\n\n<form action="https://x.test"><input name="senha"><button>ok</button></form>\n\n[a](javascript:alert(1)) <a href="data:text/html,x">b</a>',
  );
  expect(el.querySelectorAll("script, style, iframe, svg, form, button, a, input").length).toBe(0);
  expect(el.innerHTML).not.toContain("alert(1)");
  const bold = el.querySelector("b")!;
  expect(bold.textContent).toBe("negrito");
  expect(bold.getAttributeNames()).toEqual([]);
  expect(el.textContent).toContain("antes");
});

test("the HTML people write in descriptions is drawn: folds, keys, alignment, tables and comments", () => {
  const el = html('<!-- modelo: apague -->\n<details><summary>Como testar</summary>\n\n- [x] feito\n- [ ] falta\n\n</details>\n\n<p align="center"><kbd>Ctrl</kbd></p>\n\n| a | b |\n|---|---:|\n| 1 | 2 |');
  expect(el.textContent).not.toContain("apague");
  const fold = el.querySelector("details")!;
  expect(fold.open).toBe(false);
  expect(fold.querySelector("summary")!.textContent).toBe("Como testar");
  expect([...fold.querySelectorAll("input")].map((i) => i.checked)).toEqual([true, false]);
  expect(fold.querySelectorAll("li[data-task]").length).toBe(2);
  expect(el.querySelector('[data-align="center"] kbd')!.textContent).toBe("Ctrl");
  expect(el.querySelector("td[data-align]")!.textContent).toBe("2");
});

test("GitHub's notes and diffs keep their meaning", () => {
  const el = html("> [!WARNING]\n> Migração antes do deploy.\n\n```diff\n- velho\n+ novo\n```");
  const note = el.querySelector('[data-note="warning"]')!;
  expect(note.querySelector("strong")!.textContent).toBe("Atenção");
  expect(note.textContent).not.toContain("[!WARNING]");
  expect([...el.querySelectorAll("pre [data-line]")].map((l) => l.getAttribute("data-line"))).toEqual(["del", "add"]);
});

test("a line break is a break on GitHub and only a space on GitLab", () => {
  expect(html("um\ndois").querySelectorAll("br").length).toBe(1);
  expect(html("um\ndois", gitlab).querySelectorAll("br").length).toBe(0);
});

test("a description nested past any sense is cut to text instead of freezing the window", () => {
  const el = html(`${"<div>".repeat(400)}fundo${"</div>".repeat(400)}`);
  expect(el.textContent).toContain("fundo");
});
