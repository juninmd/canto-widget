import { useEffect, useState } from "react";
import FoldBlock from "../../components/FoldBlock";
import { api, errText, type MarketQuote, type WalletPosition } from "../../lib/api";
import { t } from "../../i18n";
import { formatPrice, quoteLabel } from "./market";
import { money, parseDecimal, signedMoney, walletLines, walletTotals } from "./wallet";

const FIELD = "min-h-7 w-full rounded-lg border border-edge bg-ink px-2 text-xs text-fg";
const tone = (n: number) => (n > 0 ? "text-ok" : n < 0 ? "text-danger" : "text-muted");

/** "Minha carteira": what the user holds of the followed assets, with the day's result and the total per currency. */
export default function MarketWallet({ quotes }: { quotes: MarketQuote[] }) {
  const [positions, setPositions] = useState<WalletPosition[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [symbol, setSymbol] = useState(quotes[0]?.symbol ?? "");
  const [qty, setQty] = useState("");
  const [avg, setAvg] = useState("");

  useEffect(() => {
    let alive = true;
    api.walletGet().then((p) => alive && setPositions(p)).catch((e: unknown) => alive && setError(errText(e)));
    return () => {
      alive = false;
    };
  }, []);

  async function save(next: WalletPosition[]) {
    if (busy) return false;
    setBusy(true);
    try {
      setPositions(await api.walletSet(next));
      setError("");
      return true;
    } catch (e) {
      setError(errText(e));
      return false;
    } finally {
      setBusy(false);
    }
  }

  const amount = parseDecimal(qty);
  const paid = avg.trim() === "" ? 0 : parseDecimal(avg);
  const valid = amount !== null && amount > 0 && paid !== null;

  async function add() {
    if (!valid || positions === null) return;
    const others = positions.filter((p) => p.symbol !== symbol);
    if (await save([...others, { symbol, qty: amount, avg: paid }])) {
      setQty("");
      setAvg("");
    }
  }

  const lines = walletLines(positions ?? [], quotes);
  const totals = walletTotals(lines);
  const lead = totals[0];
  return (
    <FoldBlock tab="market" id="wallet" title={t("fold.market.wallet")} summary={lead ? signedMoney(lead.day, lead.currency) : undefined}>
      <section aria-label={t("market.wallet.title")} className="flex flex-col gap-2 rounded-[14px] border border-edge bg-ink p-2.5 text-xs">
        {totals.map((x) => (
          <div key={x.currency} data-wallet-total={x.currency} className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <span className="text-base font-extrabold tabular-nums text-fg">{money(x.value, x.currency)}</span>
            <span className={`tabular-nums ${tone(x.day)}`}>{t("market.wallet.today", { value: signedMoney(x.day, x.currency) })}</span>
            {x.total !== null && <span className={`tabular-nums ${tone(x.total)}`}>{t("market.wallet.overall", { value: signedMoney(x.total, x.currency), pct: x.cost > 0 ? ((x.total / x.cost) * 100).toLocaleString(undefined, { maximumFractionDigits: 1 }) : "0" })}</span>}
          </div>
        ))}
        {positions !== null && positions.length === 0 && <p className="text-faint">{t("market.wallet.empty")}</p>}
        {lines.length > 0 && (
          <ul className="divide-y divide-edge">
            {lines.map((l) => (
              <li key={l.symbol} className="flex items-center gap-2 py-1">
                <span className="min-w-0 flex-1 truncate text-fg">{quoteLabel(l.symbol)}</span>
                <span className="tabular-nums text-muted">{t("market.wallet.qty", { qty: formatPrice({ symbol: l.symbol, group: "crypto" }, l.qty, l.qty < 1 ? 4 : 2) })}</span>
                <span className={`tabular-nums ${tone(l.day)}`}>{signedMoney(l.day, l.currency)}</span>
                <button
                  type="button"
                  aria-label={t("market.wallet.remove", { name: quoteLabel(l.symbol) })}
                  disabled={busy}
                  onClick={() => void save((positions ?? []).filter((p) => p.symbol !== l.symbol))}
                  className="canto-hit grid size-6 place-items-center rounded-md text-faint hover:bg-hover hover:text-fg"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        <form
          className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            void add();
          }}
        >
          <label className="text-[10px] text-faint">
            {t("market.wallet.asset")}
            <select className={FIELD} value={symbol} onChange={(e) => setSymbol(e.target.value)}>
              {quotes.map((q) => (
                <option key={q.symbol} value={q.symbol}>{`${quoteLabel(q.symbol)} · ${q.symbol}`}</option>
              ))}
            </select>
          </label>
          <label className="text-[10px] text-faint">
            {t("market.wallet.quantity")}
            <input className={FIELD} inputMode="decimal" value={qty} onChange={(e) => setQty(e.target.value)} />
          </label>
          <label className="text-[10px] text-faint">
            {t("market.wallet.average")}
            <input className={FIELD} inputMode="decimal" value={avg} onChange={(e) => setAvg(e.target.value)} />
          </label>
          <button type="submit" disabled={!valid || busy} className="canto-hit min-h-7 rounded-lg border border-edge px-2 text-xs text-fg hover:bg-hover disabled:opacity-50">
            {t("market.wallet.add")}
          </button>
        </form>
        <p className="text-[10px] text-faint">{t("market.wallet.hint")}</p>
        {error && <p role="alert" className="text-danger">{error}</p>}
      </section>
    </FoldBlock>
  );
}
