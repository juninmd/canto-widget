export type MNode = { id: string; label: string; diamond: boolean; w: number; h: number; x: number; y: number };
export type MEdge = { from: string; to: string; label: string };
export type MDiagram = { nodes: MNode[]; edges: MEdge[]; width: number; height: number };

const NODE = /^([\w-]+)\s*(?:\[(.+?)\]|\((.+?)\)|\{(.+?)\})?$/;
const GAP_X = 36;
const GAP_Y = 16;

/**
 * The small flowchart subset PR descriptions use (`flowchart LR`, `A[x] --> B{y}`, `-->|text|`), laid out left to
 * right by longest path. Anything else (sequence diagrams, subgraphs) returns null and stays a code block.
 */
export function layoutMermaid(code: string): MDiagram | null {
  const lines = code.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("%%"));
  if (lines.length === 0) return null;
  const head = /^(flowchart|graph)\b/.test(lines[0]!);
  if (!head && /^[a-zA-Z]+Diagram|^(sequenceDiagram|gantt|pie|journey|erDiagram|stateDiagram|classDiagram)/.test(lines[0]!)) return null;
  const nodes = new Map<string, MNode>();
  const edges: MEdge[] = [];
  const node = (token: string): string | null => {
    const m = token.trim().match(NODE);
    if (!m) return null;
    const [, id, square, round, diamond] = m as unknown as [string, string, string?, string?, string?];
    const label = square ?? round ?? diamond;
    const held = nodes.get(id);
    if (!held) nodes.set(id, { id, label: label ?? id, diamond: diamond !== undefined, w: 0, h: 0, x: 0, y: 0 });
    else if (label) Object.assign(held, { label, diamond: diamond !== undefined });
    return id;
  };
  for (const line of lines.slice(head ? 1 : 0)) {
    const parts = line.split(/\s*-->\s*(?:\|([^|]*)\|\s*)?/);
    for (let i = 0; i + 2 < parts.length; i += 2) {
      const from = node(parts[i] ?? "");
      const to = node(parts[i + 2] ?? "");
      if (from && to) edges.push({ from, to, label: parts[i + 1] ?? "" });
    }
  }
  const all = [...nodes.values()];
  if (all.length === 0 || edges.length === 0) return null;
  const layer = new Map(all.map((n) => [n.id, 0]));
  for (let pass = 0; pass < all.length; pass++) {
    for (const e of edges) {
      const next = (layer.get(e.from) ?? 0) + 1;
      if ((layer.get(e.to) ?? 0) < next && next < all.length) layer.set(e.to, next);
    }
  }
  all.forEach((n) => {
    n.w = Math.max(64, n.label.length * 6.3 + (n.diamond ? 40 : 22));
    n.h = n.diamond ? 46 : 30;
  });
  const columns: MNode[][] = [];
  all.forEach((n) => (columns[layer.get(n.id) ?? 0] ||= []).push(n));
  const cols = columns.filter(Boolean);
  const widths = cols.map((c) => Math.max(...c.map((n) => n.w)));
  const heights = cols.map((c) => c.reduce((sum, n) => sum + n.h, 0) + (c.length - 1) * GAP_Y);
  const height = Math.max(...heights) + 20;
  let x = 10;
  cols.forEach((c, i) => {
    let y = 10 + (height - 20 - heights[i]!) / 2;
    c.forEach((n) => {
      n.x = x + (widths[i]! - n.w) / 2;
      n.y = y;
      y += n.h + GAP_Y;
    });
    x += widths[i]! + GAP_X;
  });
  return { nodes: all, edges, width: x - GAP_X + 10, height };
}
