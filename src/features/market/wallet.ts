import { LOCALE } from "../../i18n";
import type { MarketQuote } from "../../lib/api";

export type Position = { symbol: string; qty: number; avg: number };

/** One holding priced with the live quote. `total` is null when no average price was given. */
export type WalletLine = { symbol: string; qty: number; avg: number; price: number; currency: string; value: number; day: number; total: number | null };
export type WalletTotals = { currency: string; value: number; day: number; total: number | null; cost: number };

const GROUP = new Intl.NumberFormat(LOCALE, { useGrouping: true }).formatToParts(1_234_567).find((p) => p.type === "group")?.value;
const ONE_GROUP = /^[1-9]\d{0,2}[.,]\d{3}$/;

/** Reads "0,05", "1.250,5", "29,000.50" or "29000": the last separator is the decimal one unless a kind repeats, or it is
 * the language's thousands separator before exactly three digits ("29.000" in pt-BR). */
export function parseDecimal(text: string): number | null {
  const s = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(s)) return null;
  const lastDot = s.lastIndexOf(".");
  const lastComma = s.lastIndexOf(",");
  const last = Math.max(lastDot, lastComma);
  let out = s;
  if (last >= 0) {
    const kind = s[last];
    const grouping = s.split(kind).length > 2 || (kind === GROUP && ONE_GROUP.test(s));
    out = grouping ? s.replace(/[.,]/g, "") : s.slice(0, last).replace(/[.,]/g, "") + "." + s.slice(last + 1);
  }
  const n = Number(out);
  return Number.isFinite(n) && n >= 0 && n <= 1e12 ? n : null;
}

/** How much is held, in the reader's language and down to a satoshi: rounding "0,00025" would show another amount. */
export const formatQty = (qty: number): string => qty.toLocaleString(LOCALE, { maximumFractionDigits: 8 });

/** Each holding against the quote of the same asset; one with no quote right now is left out of the sums. */
export function walletLines(positions: Position[], quotes: MarketQuote[]): WalletLine[] {
  const bySymbol = new Map(quotes.map((q) => [q.symbol, q]));
  return positions.flatMap((p) => {
    const q = bySymbol.get(p.symbol);
    if (!q) return [];
    const prev = q.prev_close ?? q.price;
    return [{ ...p, price: q.price, currency: q.currency ?? "", value: q.price * p.qty, day: (q.price - prev) * p.qty, total: p.avg > 0 ? (q.price - p.avg) * p.qty : null }];
  });
}

/** Sums per currency: a real and a dollar are never added together. `total` covers only the lines that have an average price. */
export function walletTotals(lines: WalletLine[]): WalletTotals[] {
  const by = new Map<string, WalletTotals>();
  for (const l of lines) {
    const t = by.get(l.currency) ?? { currency: l.currency, value: 0, day: 0, total: null, cost: 0 };
    t.value += l.value;
    t.day += l.day;
    if (l.total !== null) {
      t.total = (t.total ?? 0) + l.total;
      t.cost += l.avg * l.qty;
    }
    by.set(l.currency, t);
  }
  return [...by.values()].sort((a, b) => b.value - a.value);
}

function plain(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(LOCALE, { style: "currency", currency: currency || "USD", currencyDisplay: "narrowSymbol" }).format(Math.abs(amount));
  } catch {
    return `${currency} ${Math.abs(amount).toLocaleString(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
}

/** "R$ 1.234,56" in the reader's language, two decimals, no sign. */
export const money = (amount: number, currency: string): string => plain(Math.abs(amount), currency);

/** "+R$ 1.234,56" / "-US$ 12,00": the same with a sign; a zero (after rounding) has none. */
export function signedMoney(amount: number, currency: string): string {
  const rounded = Math.round(Math.abs(amount) * 100) / 100;
  return `${rounded === 0 ? "" : amount < 0 ? "-" : "+"}${plain(amount, currency)}`;
}
