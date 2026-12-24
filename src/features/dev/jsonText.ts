// JSON as it was typed: parsing, sorting and formatting that never round a number.

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

const fail = (e: unknown): { ok: false; error: string } => ({ ok: false, error: e instanceof Error ? e.message : String(e) });

type RawJson = { rawJSON?: (text: string) => unknown; isRawJSON?: (v: unknown) => boolean };
const { rawJSON, isRawJSON } = JSON as RawJson;

/**
 * Parses keeping each number as it was typed: a 64-bit id such as 12345678901234567890 would otherwise come back as
 * ...567000. Older webviews lack `JSON.rawJSON` and fall back to plain numbers.
 */
export function parseExact(text: string): unknown {
  if (!rawJSON) return JSON.parse(text);
  const keep = (_key: string, v: unknown, ctx?: { source?: string }) =>
    typeof v === "number" && ctx?.source !== undefined && String(v) !== ctx.source ? rawJSON(ctx.source) : v;
  return JSON.parse(text, keep as Parameters<typeof JSON.parse>[1]);
}

/** An object or an array, not a number kept as text. */
export const isBranch = (v: unknown): v is object => typeof v === "object" && v !== null && !isRawJSON?.(v);

/** The number behind a value from `parseExact`, which keeps "1.7e9" as typed text; null for anything else. */
export function numberOf(v: unknown): number | null {
  if (typeof v === "number") return v;
  return isRawJSON?.(v) ? Number(JSON.stringify(v)) : null;
}

export function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (isBranch(v)) return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys((v as Record<string, unknown>)[k])]));
  return v;
}

export function jsonDepth(v: unknown): number {
  return isBranch(v) ? 1 + Object.values(v).reduce<number>((deepest, x) => Math.max(deepest, jsonDepth(x)), 0) : 0;
}

/** `abas[0].id` into the value it points at, or undefined. */
export function jsonPath(v: unknown, path: string): unknown {
  let cur: unknown = v;
  for (const key of path.replace(/\[(\d+)\]/g, ".$1").split(".").filter(Boolean)) {
    if (!isBranch(cur)) return undefined;
    cur = (cur as Record<string, unknown>)[key];
  }
  return cur;
}

export type JsonMode = "format" | "minify" | "sort";

export function formatJson(text: string, mode: JsonMode): Parsed<{ out: string; value: unknown }> {
  try {
    const value = parseExact(text);
    const shown = mode === "sort" ? sortKeys(value) : value;
    return { ok: true, value: { out: mode === "minify" ? JSON.stringify(shown) : JSON.stringify(shown, null, 2), value } };
  } catch (e) {
    return fail(e);
  }
}
