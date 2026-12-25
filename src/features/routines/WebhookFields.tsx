import { t } from "../../i18n";
import type { HttpMethod } from "../../lib/api";
import { FIELD } from "./StepEditor";
import type { StepForm } from "./routineModel";

const METHODS: HttpMethod[] = ["POST", "GET", "PUT", "PATCH", "DELETE"];

/** Address and secret are write-only: a saved one is announced by its host and never shown again. */
export default function WebhookFields({ step, n, onChange }: { step: StepForm; n: number; onChange: (patch: Partial<StepForm>) => void }) {
  return (
    <>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
        <select value={step.method} onChange={(e) => onChange({ method: e.target.value as HttpMethod })} aria-label={t("routines.form.method", { n })} className="canto-select">
          {METHODS.map((m) => <option key={m}>{m}</option>)}
        </select>
        <input
          value={step.hookUrl}
          onChange={(e) => onChange({ hookUrl: e.target.value })}
          inputMode="url"
          spellCheck={false}
          placeholder={step.savedHost ? t("routines.form.keepUrl", { host: step.savedHost }) : "https://"}
          aria-label={t("routines.form.url", { n })}
          className={FIELD}
        />
      </div>
      <details className="text-xs text-muted" open={!!(step.body || step.header) || undefined}>
        <summary className="cursor-pointer rounded-md px-1 hover:text-fg">{t("routines.form.more")}</summary>
        <div className="mt-2 flex flex-col gap-2">
          {step.method !== "GET" && (
            <textarea value={step.body} rows={3} spellCheck={false} onChange={(e) => onChange({ body: e.target.value })} placeholder={'{"text": "..."}'} aria-label={t("routines.form.body", { n })} className={`${FIELD} resize-y font-mono !text-[11.5px]`} />
          )}
          <div className="grid grid-cols-2 gap-2">
            <input value={step.header} onChange={(e) => onChange({ header: e.target.value })} spellCheck={false} placeholder="Authorization" aria-label={t("routines.form.header", { n })} className={FIELD} />
            <input
              type="password"
              autoComplete="off"
              value={step.secret}
              onChange={(e) => onChange({ secret: e.target.value })}
              placeholder={step.hasSecret ? t("routines.form.keepSecret") : t("routines.form.secret")}
              aria-label={t("routines.form.secretOf", { n })}
              className={FIELD}
            />
          </div>
        </div>
      </details>
    </>
  );
}
