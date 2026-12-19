import type { ForgeLists } from "../../lib/api";
import type { Forge } from "./forge";
import type { CiMap } from "./forgeChecks";
import type { SummaryFocus } from "./forgeFocus";
import type { NextAction } from "./forgeNext";
import { summarize } from "./forgeTotals";
import { waitLabel } from "./reviewRadar";
import { t } from "../../i18n";
import CountUp from "../../components/CountUp";
import { FilterTile, GroupLabel, Panel } from "./ForgeBits";

const whole = (n: number) => String(Math.round(n));

type Props = {
  forge: Forge;
  lists: ForgeLists;
  ci?: CiMap;
  focus: SummaryFocus | null;
  onFocus: (f: SummaryFocus | null) => void;
  /** Items that ask for me right now; drawn as the ring and the fraction. */
  need: number;
  next: NextAction | null;
  onNext: () => void;
};

type Tile = { key: SummaryFocus; label: string; n: number; tone: "default" | "accent" | "warn" | "danger" };

/** The single flat block that says who needs me now: one next step and the clickable counts under it. */
export default function ForgeAttentionPanel({ forge, lists, ci, focus, onFocus, need, next, onNext }: Props) {
  const s = summarize(lists, ci);
  const pr = forge === "gitlab" ? "MRs" : "PRs";
  const tiles: Tile[] = [
    { key: "reviews", label: t("forge.summary.reviews"), n: s.reviews, tone: s.reviews > 0 ? "accent" : "default" },
    // GitLab has no third-party MRs list, so the tile only exists for GitHub.
    ...(forge === "github" ? [{ key: "others" as const, label: t("forge.summary.others"), n: s.others, tone: s.others > 0 ? "warn" as const : "default" as const }] : []),
    { key: "mine", label: t("forge.summary.mine", { pr }), n: s.mine, tone: "default" },
    ...(s.failing === null ? [] : [{ key: "failing" as const, label: t("forge.summary.failing"), n: s.failing, tone: s.failing > 0 ? "danger" as const : "default" as const }]),
    { key: "issues", label: t("forge.summary.issues"), n: s.issues, tone: "default" },
  ];
  const total = s.reviews + s.others + s.mine + s.issues;
  const share = total > 0 ? Math.min(1, need / total) : 0;

  return (
    <Panel className="gap-1.5 p-2.5">
      <GroupLabel
        right={
          <span className="flex shrink-0 items-center gap-2">
            <span role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={need} aria-label={t("forge.radar.label", { n: need, total })} title={t("forge.radar.label", { n: need, total })} className="h-1 w-14 overflow-hidden rounded-full bg-edge">
              <span className="block h-full rounded-full bg-accent" style={{ width: `${share * 100}%` }} />
            </span>
            <span title={t("forge.radar.label", { n: need, total })} className="font-mono text-xs tabular-nums text-faint">
              {need}/{total}
            </span>
          </span>
        }
      >
        {t("forge.attention.heading")}
      </GroupLabel>
      {next && (
        <div className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${next.reason === "mine" ? "border-danger/40 bg-danger/10" : "border-accent/40 bg-accent/10"}`}>
          <span className="min-w-0 flex-1">
            <span className="flex flex-wrap items-center gap-x-1 text-[0.625rem] font-medium leading-4 text-muted">
              <span>{t("forge.next.title")}</span>
              <span aria-hidden="true">·</span>
              <span>{next.reason === "mine" ? t("forge.next.mine") : t("forge.next.review", { wait: waitLabel(next.hours) })}</span>
            </span>
            <span className="line-clamp-1 block text-sm font-semibold leading-5 text-fg">{next.item.title}</span>
          </span>
          <button
            type="button"
            onClick={onNext}
            aria-label={t("forge.next.openOf", { title: next.item.title })}
            className={`canto-hit shrink-0 rounded-md px-3 py-1.5 text-xs font-semibold ${
              next.reason === "mine" ? "bg-danger text-on-danger" : "bg-accent text-on-accent"
            }`}
          >
            {t("forge.next.open")}
          </button>
        </div>
      )}
      <div role="group" aria-label={t("forge.summary.label")} className="grid min-w-0 gap-1" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
        {tiles.map((x) => (
          <FilterTile
            key={x.key}
            active={focus === x.key}
            onClick={() => onFocus(focus === x.key ? null : x.key)}
            value={<CountUp value={x.n} format={whole} />}
            label={x.label}
            title={t("uiForge.tileTitle", { label: x.label })}
            tone={x.tone}
          />
        ))}
      </div>
    </Panel>
  );
}
