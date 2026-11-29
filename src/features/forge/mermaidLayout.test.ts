import { expect, test } from "bun:test";
import { layoutMermaid } from "./mermaidLayout";

test("a flowchart becomes nodes in columns, left to right, with the edge labels", () => {
  const d = layoutMermaid("flowchart LR\n  A[Evento] --> B{Mesmo PR?}\n  B -->|sim| C[Linha do tempo]\n  B -->|não| D[Novo cartão]");
  expect(d).not.toBeNull();
  const by = Object.fromEntries(d!.nodes.map((n) => [n.id, n]));
  expect(by.A!.x).toBeLessThan(by.B!.x);
  expect(by.B!.x).toBeLessThan(by.C!.x);
  expect(by.C!.x + by.C!.w / 2).toBeCloseTo(by.D!.x + by.D!.w / 2);
  expect(by.B!.diamond).toBe(true);
  expect(d!.edges.map((e) => e.label)).toEqual(["", "sim", "não"]);
});

test("a chain on one line is split into its edges", () => {
  expect(layoutMermaid("graph TD\nA --> B --> C")!.edges).toHaveLength(2);
});

test("other diagram types and non-diagrams stay code", () => {
  expect(layoutMermaid("sequenceDiagram\nA->>B: oi")).toBeNull();
  expect(layoutMermaid("só texto")).toBeNull();
  expect(layoutMermaid("")).toBeNull();
});
