import { useState } from "react";
import { t } from "../../i18n";
import { ProgressRing } from "@juninmd/sonido";
import Accordion from "../../components/Accordion";
import CountUp from "../../components/CountUp";
import { loadClosed, toggleClosed } from "./forgeClosed";
import type { ForgeLists } from "../../lib/api";
import type { Forge } from "./forge";
import type { CiMap } from "./forgeChecks";
import type { SummaryFocus } from "./forgeFocus";
import { summarize } from "./forgeTotals";

const whole = (n: number) => String(Math.round(n));

type Props = { forge: Forge; lists: ForgeLists; ci?: CiMap; focus: SummaryFocus | null; onFocus: (f: SummaryFocus | null) => void; /** Items that ask for me right now; drawn as the ring on the left. */ need?: number };

/** Four numbers that say what needs attention; each is also a toggle that narrows the lists to its group. */
export default function ForgeSummary({ forge, lists, ci, focus, onFocus, need = 0 }: Props) {
  const [closed, setClosed] = useState(loadClosed);
  const foldKey = `${forge}:summary`;
  const s = summarize(lists, ci);
  const pr = forge === "gitlab" ? "MRs" : "PRs";
  const tiles: { key: SummaryFocus; label: string; n: number; hot: string }[] = [
    { key: "reviews", label: t("forge.summary.reviews"), n: s.reviews, hot: s.reviews > 0 ? "text-accent-text" : "" },
    // GitLab has no third-party PRs list, so the tile only exists for GitHub.
    ...(forge === "github"
      ? [{ key: "others" as const, label: t("forge.summary.others"), n: s.others, hot: s.others > 0 ? "text-warn" : "" }]
      : []),
    { key: "mine", label: t("forge.summary.mine", { pr }), n: s.mine, hot: "" },
    ...(s.failing === null ? [] : [{ key: "failing" as const, label: t("forge.summary.failing"), n: s.failing, hot: s.failing > 0 ? "text-danger" : "" }]),
    { key: "issues", label: t("forge.summary.issues"), n: s.issues, hot: "" },
  ];
  const total = s.reviews + s.others + s.mine + s.issues;
  const share = total > 0 ? Math.min(1, need / total) : 0;
  return (
    <Accordion
      id={`forge-${forge}-summary`}
      level={3}
      open={!closed.has(foldKey)}
      onToggle={() => setClosed(toggleClosed(closed, foldKey))}
      headingClassName="mb-1"
      buttonClassName="min-h-[28px] gap-1.5 rounded px-0.5 py-1 text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted hover:text-fg"
      title={
        <>
          <span className="canto-fold-title flex items-center gap-1.5">{t("forge.summary.label")}</span>
          <span className="text-[10px] font-medium normal-case tracking-normal tabular-nums text-faint" title={t("forge.radar.label", { n: need, total })}>
            {need}/{total}
          </span>
          <span aria-hidden="true" className="h-px min-w-4 flex-1 bg-edge" />
        </>
      }
    >
    <div data-surface="summary" className="flex items-center gap-3 rounded-xl border border-edge bg-ink/40 px-3 py-2.5">
      <ProgressRing value={share} size={88} thickness={9} label={t("forge.radar.label", { n: need, total })} className="shrink-0">
        <span className="grid place-content-center text-center" aria-hidden="true">
          <b className="text-xl leading-none tabular-nums text-fg">
            <CountUp value={need} format={whole} />
          </b>
          <small className="text-[9px] leading-tight text-muted">{t("forge.radar.center")}</small>
        </span>
      </ProgressRing>
    <div role="group" aria-label={t("forge.summary.label")} className="grid min-w-0 flex-1 gap-1.5" style={{ gridTemplateColumns: `repeat(${tiles.length > 4 ? 3 : 2}, minmax(0, 1fr))` }}>
      {tiles.map((x) => {
        const on = focus === x.key;
        return (
          <button
            key={x.key}
            type="button"
            aria-pressed={on}
            title={t("uiForge.tileTitle", { label: x.label })}
            onClick={() => onFocus(on ? null : x.key)}
            className={`canto-hit rounded-none border-l-2 px-2 py-0.5 text-left transition-colors ${
              on ? "border-accent bg-accent/10" : "border-edge hover:border-line hover:bg-hover active:bg-active"
            }`}
          >
            <span className={`block text-xl font-semibold leading-tight tracking-tight tabular-nums ${x.hot || "text-fg"}`}>
              <CountUp value={x.n} format={whole} />
            </span>
            <span className="block truncate text-[10px] text-muted">{x.label}</span>
          </button>
        );
      })}
    </div>
    </div>
    </Accordion>
  );
}
