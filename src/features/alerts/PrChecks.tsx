import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { api, type PrJob } from "../../lib/api";
import { fitRows, groupChecks, shortCheck, type CheckGroup } from "./checkGroups";
import { CheckIcon, CrossIcon } from "../../components/Icons";
import { t } from "../../i18n";

const ROWS = 2;
const CHIP = "inline-flex h-[26px] max-w-full items-center gap-1.5 rounded-full pl-[7px] pr-2.5 text-[12.5px] ring-1 ring-inset transition";
const LOOK: Record<PrJob["state"], { chip: string; icon: string }> = {
  failure: { chip: "bg-danger/10 font-semibold text-fg ring-danger/35 hover:bg-danger/25", icon: "text-danger" },
  running: { chip: "bg-warn/10 text-fg ring-warn/35 hover:bg-warn/25", icon: "text-warn" },
  success: { chip: "bg-ok/10 text-fg ring-ok/35 hover:bg-ok/25", icon: "text-ok" },
  none: { chip: "bg-line/10 text-muted ring-line/35 hover:bg-line/25", icon: "text-muted" },
};

const duration = (s: number) => (s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`);

function StateIcon({ state }: { state: PrJob["state"] }) {
  if (state === "failure") return <CrossIcon />;
  if (state === "success") return <CheckIcon />;
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className={state === "running" ? "motion-safe:animate-spin motion-safe:[animation-duration:1.6s]" : ""}>
      <path d={state === "running" ? "M13.5 8A5.5 5.5 0 1 1 8 2.5" : "M4 8h8"} />
    </svg>
  );
}

function Chip({ check, onSplit }: { check: CheckGroup; onSplit: () => void }) {
  const { name, state, seconds, times, url } = check;
  const word = check.label || t(`alert.check.${state}`);
  const full = `${name}: ${word}${times > 1 ? ` ×${times}` : seconds > 0 ? ` (${duration(seconds)})` : ""}`;
  // Where there is little room, only what failed or still runs says for how long.
  const time = state === "failure" || state === "running" ? "" : "hidden @[640px]:inline";
  const body = (
    <>
      <span aria-hidden="true" className={`shrink-0 [&_svg]:size-[13px] ${LOOK[state].icon}`}><StateIcon state={state} /></span>
      <span className="truncate">{shortCheck(name)}</span>
      {times > 1 ? <small className="tnum text-xs font-normal text-muted">×{times}</small> : seconds > 0 && <small className={`tnum shrink-0 text-xs font-normal text-muted ${time}`}>{duration(seconds)}</small>}
    </>
  );
  const look = `${CHIP} ${LOOK[state].chip}`;
  if (times < 2 && !url) return <span data-check={state} title={full} className={look}>{body}<span className="sr-only">{word}</span></span>;
  return (
    <button type="button" data-check={state} title={full} aria-label={full} onClick={() => (times > 1 ? onSplit() : void api.openLink(url).catch(() => {}))} className={look}>
      {body}
    </button>
  );
}

/** The pipeline as chips: as many as two lines hold at this width, and a "+N" for the rest. */
export default function PrChecks({ jobs }: { jobs: PrJob[] }) {
  const [split, setSplit] = useState(false);
  const [all, setAll] = useState(false);
  const [width, setWidth] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const checks = useMemo(() => groupChecks(jobs, split), [jobs, split]);
  // A new width or list starts over from every chip; the measure below runs before anything is painted.
  const key = `${width}|${split}|${checks.map((c) => `${c.state}${c.name}`).join()}`;
  const [fit, setFit] = useState({ key: "", shown: 0 });
  const shown = all || fit.key !== key ? checks.length : fit.shown;

  useEffect(() => {
    const el = row.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (all || !row.current) return;
    const tops = [...row.current.children].map((el) => (el as HTMLElement).offsetTop);
    const cut = fitRows(tops, ROWS);
    // The "+N" itself may be what wrapped: then one more chip gives it the place.
    if (cut < tops.length) setFit({ key, shown: Math.max(1, shown < checks.length ? shown - 1 : cut) });
  }, [all, key, shown, checks.length]);

  const failed = jobs.filter((j) => j.state === "failure").length;
  const rest = checks.slice(shown).reduce((n, c) => n + c.times, 0);
  const summary = failed ? t("alert.checks.failed", { failed, total: jobs.length }) : t("alert.checks");
  return (
    <section aria-label={summary} data-checks className="@container shrink-0">
      <div ref={row} className={`relative flex flex-wrap items-center gap-1.5 ${all ? "max-h-40 overflow-y-auto" : ""}`}>
        {checks.slice(0, shown).map((c, i) => <Chip key={`${c.state}|${c.name}|${i}`} check={c} onSplit={() => setSplit(true)} />)}
        {(rest > 0 || all) && (
          <button type="button" aria-expanded={all} aria-label={all ? undefined : t("alert.check.more", { n: rest })} onClick={() => setAll(!all)} className={`${CHIP} pl-2.5 tnum ${LOOK.none.chip}`}>
            {all ? t("alert.fewer") : `+${rest}`}
          </button>
        )}
      </div>
    </section>
  );
}
