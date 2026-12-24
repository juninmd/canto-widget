import { useRef, useState } from "react";
import { t } from "../../i18n";
import type { RoutineDraft } from "../../lib/api";
import { IS_MOBILE } from "../../lib/platform";
import DayPicker from "./DayPicker";
import StepEditor from "./StepEditor";
import StepIcon from "./StepIcon";
import { draftOf, missing, newStep, type RoutineForm as Form, type StepForm, type StepKind } from "./routineModel";

type Props = {
  initial: Form;
  editing: boolean;
  onSave: (draft: RoutineDraft, auto: boolean) => Promise<boolean>;
  onClose: () => void;
  onError: (message: string) => void;
};

const KINDS: StepKind[] = IS_MOBILE ? ["page", "webhook", "manual"] : ["page", "program", "webhook", "manual"];
const LABEL = "text-[11px] font-semibold uppercase tracking-wider text-faint";

/** Creates or edits a routine. What is missing is said by the save button, only after it is pressed. */
export default function RoutineForm({ initial, editing, onSave, onClose, onError }: Props) {
  const [form, setForm] = useState(initial);
  const [warning, setWarning] = useState("");
  const [saving, setSaving] = useState(false);
  const list = useRef<HTMLOListElement>(null);

  function set(patch: Partial<Form>) {
    setWarning("");
    setForm((f) => ({ ...f, ...patch }));
  }
  // From the current steps, not the rendered ones: the program dialog answers long after it was opened.
  function setSteps(change: (steps: StepForm[]) => StepForm[]) {
    setWarning("");
    setForm((f) => ({ ...f, steps: change(f.steps) }));
  }
  const setStep = (key: string, patch: Partial<StepForm>) => setSteps((steps) => steps.map((s) => (s.key === key ? { ...s, ...patch } : s)));

  function add(kind: StepKind) {
    setSteps((steps) => [...steps, newStep(kind)]);
    // The new step is what the person came to fill in.
    setTimeout(() => list.current?.lastElementChild?.querySelector<HTMLElement>("input, li > div:nth-of-type(2) button")?.focus(), 0);
  }

  function move(index: number, delta: -1 | 1) {
    setSteps((steps) => {
      const moved = [...steps];
      [moved[index], moved[index + delta]] = [moved[index + delta], moved[index]];
      return moved;
    });
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const gap = missing(form);
    if (gap) return setWarning(gap);
    setSaving(true);
    const saved = await onSave(draftOf(form), form.auto);
    setSaving(false);
    if (saved) onClose();
  }

  const canAuto = form.time !== "" && form.steps.some((s) => s.kind !== "manual");
  return (
    <form onSubmit={(e) => void submit(e)} className="flex h-full min-h-0 flex-col" aria-label={t(editing ? "routines.form.edit" : "routines.form.new")}>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-3 pr-1">
        <h2 className="text-sm font-semibold text-fg">{t(editing ? "routines.form.edit" : "routines.form.new")}</h2>
        <input autoFocus value={form.title} maxLength={300} onChange={(e) => set({ title: e.target.value })} placeholder={t("routines.form.namePlaceholder")} aria-label={t("routines.form.name")} className="canto-field w-full px-3 py-2 text-sm" />
        <DayPicker days={form.days} monthDay={form.monthDay} onChange={(days, monthDay) => set({ days, monthDay })} />
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 text-xs text-muted">
            {t("routines.form.time")}
            <input type="time" value={form.time} onChange={(e) => set({ time: e.target.value })} className="canto-field !rounded-lg px-2 py-1 text-xs" />
            {form.time !== "" && <button type="button" onClick={() => set({ time: "" })} className="canto-hit px-1 text-faint hover:text-fg">{t("routines.form.noTime")}</button>}
          </label>
          {canAuto && (
            <label className="flex items-start gap-2 text-xs text-fg">
              <input type="checkbox" checked={form.auto} onChange={(e) => set({ auto: e.target.checked })} className="canto-box mt-px" />
              <span>
                {t("routines.form.auto", { time: form.time })}
                <span className="block text-[11px] text-faint">{t("routines.form.autoHint")}</span>
              </span>
            </label>
          )}
        </div>
        <section className="flex flex-col gap-2">
          <h3 className={LABEL}>{t("routines.form.steps")}</h3>
          <ol ref={list} className="flex flex-col gap-2">
            {form.steps.map((s, i) => (
              <StepEditor
                key={s.key}
                step={s}
                index={i}
                total={form.steps.length}
                onChange={(patch) => setStep(s.key, patch)}
                onMove={(delta) => move(i, delta)}
                onRemove={() => setSteps((steps) => steps.filter((x) => x.key !== s.key))}
                onError={onError}
              />
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-2">
            {KINDS.map((kind) => (
              <button key={kind} type="button" onClick={() => add(kind)} className="flex min-h-9 items-center gap-2 rounded-xl border border-dashed border-line/70 px-3 text-xs font-medium text-muted hover:border-accent hover:text-fg">
                <StepIcon kind={kind} />
                {t(`routines.add.${kind}`)}
              </button>
            ))}
          </div>
        </section>
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-edge pt-2.5">
        <p role="alert" className="min-w-0 flex-1 text-[11.5px] text-danger">{warning}</p>
        <button type="button" onClick={onClose} className="canto-hit rounded-lg px-3 py-1.5 text-xs text-muted hover:text-fg">{t("common.cancel")}</button>
        <button type="submit" disabled={saving} className="rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-on-accent disabled:opacity-60">{t("routines.form.save")}</button>
      </div>
    </form>
  );
}
