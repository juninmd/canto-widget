import { t } from "../../i18n";
import { api, errText } from "../../lib/api";
import { ChevronIcon, CrossIcon } from "../../components/Icons";
import StepIcon from "./StepIcon";
import WebhookFields from "./WebhookFields";
import { programName, suggestedTitle, type StepForm } from "./routineModel";

export const FIELD = "canto-field w-full min-w-0 !rounded-lg px-2 py-1.5 text-[12.5px]";
const TOOL = "canto-hit grid size-6 place-items-center rounded-md text-faint enabled:hover:bg-hover enabled:hover:text-fg disabled:opacity-35";

type Props = {
  step: StepForm;
  index: number;
  total: number;
  onChange: (patch: Partial<StepForm>) => void;
  onMove: (delta: -1 | 1) => void;
  onRemove: () => void;
  onError: (message: string) => void;
};

/** One step in the form: its target first, its name after (it can stay empty, the target gives one). */
export default function StepEditor({ step, index, total, onChange, onMove, onRemove, onError }: Props) {
  const n = index + 1;
  const kindName = t(`routines.kind.${step.kind}`);

  async function pick() {
    try {
      const path = await api.routinePickProgram();
      if (path) onChange({ path });
    } catch (e) {
      onError(errText(e));
    }
  }

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-edge bg-panel/50 p-2.5">
      <div className="flex items-center gap-2 text-xs text-muted">
        <span className="grid size-6 place-items-center rounded-full bg-accent/15 text-accent-text"><StepIcon kind={step.kind} size={13} /></span>
        <span className="font-medium text-fg">{kindName}</span>
        <span className="ml-auto flex">
          <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={t("routines.form.up", { n })} title={t("routines.form.up", { n })} className={`${TOOL} [&>svg]:-rotate-90`}><ChevronIcon dir="right" /></button>
          <button type="button" disabled={index === total - 1} onClick={() => onMove(1)} aria-label={t("routines.form.down", { n })} title={t("routines.form.down", { n })} className={`${TOOL} [&>svg]:rotate-90`}><ChevronIcon dir="right" /></button>
          <button type="button" onClick={onRemove} aria-label={t("routines.form.remove", { n })} title={t("routines.form.remove", { n })} className={TOOL}><CrossIcon /></button>
        </span>
      </div>
      {step.kind === "page" && (
        <input value={step.url} onChange={(e) => onChange({ url: e.target.value })} inputMode="url" placeholder="github.com/pulls" aria-label={t("routines.form.url", { n })} className={FIELD} />
      )}
      {step.kind === "program" && (
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
          <button type="button" onClick={() => void pick()} title={step.path || undefined} className="max-w-44 truncate rounded-lg border border-edge px-2.5 text-xs font-medium text-fg hover:border-line hover:bg-hover">
            {step.path ? programName(step.path) : t("routines.form.pick")}
          </button>
          <input value={step.args} onChange={(e) => onChange({ args: e.target.value })} placeholder={t("routines.form.args")} aria-label={t("routines.form.argsOf", { n })} spellCheck={false} className={FIELD} />
        </div>
      )}
      {step.kind === "webhook" && <WebhookFields step={step} n={n} onChange={onChange} />}
      <input
        value={step.title}
        maxLength={300}
        onChange={(e) => onChange({ title: e.target.value })}
        placeholder={suggestedTitle(step) || t(step.kind === "manual" ? "routines.form.what" : "routines.form.stepName")}
        aria-label={t("routines.form.stepNameOf", { n })}
        className={FIELD}
      />
    </li>
  );
}
