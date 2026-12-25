import { expect, test } from "bun:test";
import type { MarketQuote } from "../../lib/api";
import { formatQty, parseDecimal, signedMoney, walletLines, walletTotals } from "./wallet";

const quote = (symbol: string, price: number, prev: number | null, currency: string | null): MarketQuote => ({
  symbol, group: "crypto", price, change: 0, points: [], times: [], currency, prev_close: prev,
  open: null, day_low: null, day_high: null, year_low: null, year_high: null, market_time: null, session: null,
});
const QUOTES = [quote("BTC/USD", 100_000, 98_000, "USD"), quote("ETH/USD", 3_000, 3_200, "USD"), quote("USD/BRL", 5.5, 5.4, "BRL")];

test("amounts read in either decimal style and refuse what is not a number", () => {
  expect(parseDecimal("0,05")).toBe(0.05);
  expect(parseDecimal("0.125")).toBe(0.125);
  expect(parseDecimal("1.250,5")).toBe(1250.5);
  expect(parseDecimal("29,000.50")).toBe(29000.5);
  expect(parseDecimal("1.250.000")).toBe(1250000);
  expect(parseDecimal("R$ 29000")).toBe(29000);
  expect(parseDecimal("abc")).toBeNull();
  expect(parseDecimal("")).toBeNull();
  expect(parseDecimal("9999999999999")).toBeNull();
});

test("a lone thousands separator is not a decimal point: 29.000 paid for a bitcoin is 29 thousand", () => {
  expect(parseDecimal("29.000")).toBe(29000);
  expect(parseDecimal("1.500")).toBe(1500);
  expect(parseDecimal("350.000")).toBe(350000);
  // The comma is pt-BR's decimal mark, and a leading zero or another digit count can't be a thousands group.
  expect(parseDecimal("1,500")).toBe(1.5);
  expect(parseDecimal("0.005")).toBe(0.005);
  expect(parseDecimal("29.0001")).toBe(29.0001);
  expect(parseDecimal("29.5")).toBe(29.5);
});

test("a quantity is shown as it was typed, down to a satoshi", () => {
  expect(formatQty(0.00025)).toBe("0,00025");
  expect(formatQty(0.00000001)).toBe("0,00000001");
  expect(formatQty(1.2345)).toBe("1,2345");
  expect(formatQty(1500)).toBe("1.500");
  expect(formatQty(0.1 + 0.2)).toBe("0,3");
});

test("a holding earns the day against yesterday's close and the total against what was paid", () => {
  const [btc] = walletLines([{ symbol: "BTC/USD", qty: 0.5, avg: 60_000 }], QUOTES);
  expect(btc.day).toBe(1_000);
  expect(btc.total).toBe(20_000);
  expect(btc.value).toBe(50_000);
});

test("with no average price there is no total, and with no close the day is flat", () => {
  const [a] = walletLines([{ symbol: "BTC/USD", qty: 1, avg: 0 }], QUOTES);
  expect(a.total).toBeNull();
  const [b] = walletLines([{ symbol: "BTC/USD", qty: 1, avg: 1 }], [quote("BTC/USD", 10, null, "USD")]);
  expect(b.day).toBe(0);
});

test("an asset with no quote right now is left out instead of breaking the sums", () => {
  expect(walletLines([{ symbol: "DOGE/USD", qty: 1, avg: 1 }], QUOTES)).toEqual([]);
});

test("totals are per currency and a loss reads negative", () => {
  const lines = walletLines(
    [{ symbol: "BTC/USD", qty: 1, avg: 90_000 }, { symbol: "ETH/USD", qty: 2, avg: 3_000 }, { symbol: "USD/BRL", qty: 1000, avg: 5 }],
    QUOTES,
  );
  const totals = walletTotals(lines);
  expect(totals.map((t) => t.currency)).toEqual(["USD", "BRL"]);
  const usd = totals[0];
  expect(usd.day).toBe(2_000 - 400);
  expect(usd.total).toBe(10_000 + 0);
  expect(usd.cost).toBe(90_000 + 6_000);
  expect(totals[1].day).toBeCloseTo(100, 6);
});

test("money is signed and a zero has no sign", () => {
  expect(signedMoney(1234.5, "BRL")).toMatch(/^\+R\$\s?1\.234,50$/);
  expect(signedMoney(-12, "USD")).toMatch(/^-\$\s?12,00$/);
  expect(signedMoney(0.001, "BRL")).toMatch(/^R\$\s?0,00$/);
});
