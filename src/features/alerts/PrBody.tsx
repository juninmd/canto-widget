import { useState } from "react";
import type { PrInfo } from "./prInfo";
import type { PrBackend } from "../forge/prApi";
import PrMarkdown from "../forge/PrMarkdown";
import { t } from "../../i18n";

const CHECK = { success: "✔", failure: "✖", running: "…", none: "·" } as const;

/** What the PR says (its description, as markdown with pictures) and how its pipeline stands, from the forge itself. */
export default function PrBody({ back, info }: { back: PrBackend; info: PrInfo }) {
  const [open, setOpen] = useState(false);
  const body = info.meta?.body?.trim() ?? "";
  const jobs = info.detail?.jobs ?? [];
  const failed = jobs.filter((j) => j.state === "failure").length;
  if (!body && jobs.length === 0) return null;
  return (
    <div className="grid min-w-0 gap-1.5">
      {info.detail && (
        <p data-pr-meta className="m-0 flex min-w-0 flex-wrap items-center gap-1.5 font-mono text-[11px] text-muted">
          <code className="truncate rounded bg-edge px-1.5 py-0.5 text-fg">{info.detail.head_branch}</code>
          <span aria-hidden="true">→</span>
          <code className="truncate rounded bg-edge px-1.5 py-0.5 text-fg">{info.detail.base_branch}</code>
          <span>{t("alert.pr.files", { n: info.detail.changed_files })}</span>
        </p>
      )}
      {body && (
        <section aria-label={t("alert.desc.pr")} className="min-w-0 rounded-lg border border-edge bg-ink px-2.5 py-2">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-faint">{t("alert.desc.pr")}</p>
          <div data-desc-box className={`min-w-0 overflow-y-auto ${open ? "max-h-56" : "max-h-24 overflow-hidden [mask-image:linear-gradient(#000_60%,transparent)]"}`}>
            <PrMarkdown back={back} text={body} />
          </div>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 text-[11px] text-accent-text hover:underline">
            {open ? t("alert.desc.collapse") : t("alert.desc.expand")}
          </button>
        </section>
      )}
      {jobs.length > 0 && (
        <section aria-label={t("alert.checks")} data-checks className="min-w-0 rounded-lg border border-edge bg-ink px-2.5 py-2">
          <p className="mb-1 flex justify-between text-[10px] font-semibold uppercase tracking-widest text-faint">
            <span>{t("alert.checks")}</span>
            <span className={`font-mono normal-case tracking-normal ${failed ? "text-danger" : "text-ok"}`}>
              {failed ? t("alert.checks.failed", { failed, total: jobs.length }) : t("alert.checks.passed", { total: jobs.length })}
            </span>
          </p>
          <ul className="m-0 grid max-h-28 list-none gap-0.5 overflow-y-auto p-0">
            {jobs.map((j) => (
              <li key={`${j.name}|${j.url}`} className="flex items-center gap-2 text-[11.5px]">
                <span aria-hidden="true" className={j.state === "failure" ? "text-danger" : j.state === "success" ? "text-ok" : "text-muted"}>
                  {CHECK[j.state] ?? "·"}
                </span>
                <span className="min-w-0 flex-1 truncate font-mono text-fg">{j.name}</span>
                {j.seconds > 0 && <span className="font-mono text-[10.5px] text-faint">{j.seconds < 60 ? `${j.seconds}s` : `${Math.floor(j.seconds / 60)}m ${j.seconds % 60}s`}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
