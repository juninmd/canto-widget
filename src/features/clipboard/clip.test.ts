import { describe, expect, test } from "bun:test";
import type { ClipImage, ClipItem } from "../../lib/api";
import { clipKind, clipLine, compactCount, imageLabel, itemKind, kindCounts, parseMaxPinned, sameClips, sizeLabel } from "./clip";

describe("clipKind", () => {
  test("a lone URL is a link, but a sentence containing one is text", () => {
    expect(clipKind(" https://example.com/docs?a=1 ")).toBe("link");
    expect(clipKind("veja https://example.com depois")).toBe("text");
  });

  test("hex and css colors get a swatch", () => {
    expect(clipKind("#4f46e5")).toBe("color");
    expect(clipKind("#fff")).toBe("color");
    expect(clipKind("rgb(10, 20, 30)")).toBe("color");
    expect(clipKind("#4f46e")).toBe("text");
    expect(clipKind("#issue-12")).toBe("text");
  });

  test("snippets are shown as code so indentation survives", () => {
    expect(clipKind("SELECT id FROM tarefas;")).toBe("code");
    expect(clipKind("const a = () => 1")).toBe("code");
    expect(clipKind("fn main() {\n  println!(\"oi\");\n}")).toBe("code");
    expect(clipKind("Obrigado pelo retorno! Sigo com a revisão amanhã.")).toBe("text");
    expect(clipKind("2026-09-18 14:00:10 INFO worker-0 job 4200")).toBe("code");
  });

  test("a lone JSON object or array is parsed and shown as json, not code", () => {
    expect(clipKind('{"nome":"Ana","idade":30}')).toBe("json");
    expect(clipKind("[1, 2, 3]")).toBe("json");
    expect(clipKind("{not valid json}")).toBe("code");
  });

  test("a lone e-mail address is recognized, a sentence containing one is not", () => {
    expect(clipKind("ana@example.com")).toBe("email");
    expect(clipKind("fale com ana@example.com amanhã")).toBe("text");
  });

  test("common phone shapes are recognized, a plain date is not", () => {
    expect(clipKind("(11) 98765-4321")).toBe("phone");
    expect(clipKind("+55 11 98765-4321")).toBe("phone");
    expect(clipKind("11987654321")).toBe("phone");
    expect(clipKind("2026-09-18")).toBe("text");
    expect(clipKind("555.123.4567")).toBe("phone");
    expect(clipKind("3722-1234")).toBe("phone");
    expect(clipKind("16 3722-1234")).toBe("phone");
  });

  test.each([
    ["an IP address", "192.168.10.25"],
    ["a Brazilian date", "24-12-2026"],
    ["a dotted date", "24.12.2026"],
    ["a CEP", "01310-100"],
    ["a CPF", "123.456.789-09"],
    ["an RG", "12.345.678-9"],
    ["a grouped number", "1.250.000.000"],
    ["a coordinate", "-23.550520"],
  ])("%s has the characters of a phone but is not one", (_what, text) => {
    expect(clipKind(text)).toBe("text");
  });

  test.each(["Use o cupom CANTO10 até sexta", "Let me know if it works", "Update the doc when you can", "pub às 20h com o time", "class das 10h cancelada"])(
    "a sentence that opens with a keyword is text: %s",
    (text) => {
      expect(clipKind(text)).toBe("text");
    },
  );

  test.each([
    "import os",
    'import { useState } from "react"',
    "import numpy as np",
    "export const total = 3",
    "let total = 3",
    "function soma(a, b)",
    "def soma(a, b):",
    "class Pedido:",
    "pub struct Pedido",
    "select id\nfrom pedidos",
    "UPDATE pedidos SET pago = 1",
    "insert into pedidos values (1)",
    "<div class=\"caixa\">oi</div>",
    "use std::fs",
  ])("real code stays code: %s", (text) => {
    expect(clipKind(text)).toBe("code");
  });
});

test("compactCount never shows '1.000 mil' when thousands round up to a million", () => {
  expect(compactCount(999_949)).toBe("999,9 mil");
  expect(compactCount(999_960)).toBe("1 mi");
});

test("sizeLabel stays readable from a few characters to millions", () => {
  expect(sizeLabel(42)).toBe("42 caracteres");
  expect(sizeLabel(32_000)).toBe("32 mil caracteres");
  expect(sizeLabel(2_150_000)).toBe("2,2 mi caracteres");
});

const item = (preview: string, image?: ClipImage): ClipItem => ({ id: preview, preview, chars: preview.length, kept: preview.length, truncated: false, copied_at: 1, pinned: false, image });

test("an image is named by its size, since it has no text", () => {
  expect(itemKind(item("", { width: 1920, height: 1080, bytes: 348_160 }))).toBe("image");
  expect(clipLine(item("", { width: 1920, height: 1080, bytes: 348_160 }))).toBe("imagem 1920 × 1080");
  expect(imageLabel({ width: 1920, height: 1080, bytes: 348_160 })).toBe("1920 × 1080 · 340 KB");
  expect(clipLine(item("duas\n  linhas"))).toBe("duas linhas");
});

test("kindCounts tallies every kind, zero included", () => {
  expect(kindCounts([...["https://a.io", "https://b.io", "#fff", "oi", "x@y.com"].map((p) => item(p)), item("", { width: 2, height: 1, bytes: 9 })])).toEqual({ link: 2, color: 1, json: 0, email: 1, phone: 0, code: 0, text: 1, image: 1 });
  expect(Object.values(kindCounts([])).every((n) => n === 0)).toBe(true);
});

test("parseMaxPinned accepts whole numbers up to 1000 and ignores a keystroke in progress", () => {
  expect(parseMaxPinned("25")).toBe(25);
  expect(parseMaxPinned(" 7 ")).toBe(7);
  expect(parseMaxPinned("5000")).toBe(1000);
  for (const bad of ["", "0", "-3", "1.5", "abc"]) expect(parseMaxPinned(bad)).toBeNull();
});

describe("sameClips", () => {
  const a = { id: "c1", preview: "oi", chars: 2, kept: 2, truncated: false, copied_at: 1, pinned: false };
  test("fresh copies of the same clips are the same list", () => {
    expect(sameClips([a], [{ ...a }])).toBe(true);
    expect(sameClips([], [])).toBe(true);
  });
  test("a new clip, a pin or a re-copy is a change", () => {
    expect(sameClips([a], [a, { ...a, id: "c2" }])).toBe(false);
    expect(sameClips([a], [{ ...a, pinned: true }])).toBe(false);
    expect(sameClips([a], [{ ...a, copied_at: 2 }])).toBe(false);
  });
});
