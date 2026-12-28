import { useState, type FormEvent } from "react";
import type { Arrangement, WidgetsConfig } from "../../lib/api";
import { t } from "../../i18n";
import { adopt, current, MAX_ARRANGEMENTS, NAME_MAX, removeArrangement, saveAs, TEMPLATES, type TemplateId } from "./widgetsModel";

const CHIP = "canto-hit rounded-full border px-2.5 py-0.5 text-xs";
const OFF = "border-edge bg-ink/60 text-muted hover:border-accent hover:text-fg disabled:opacity-40";

const nameOfSet = (a: Arrangement) => a.name || t("settings.widgets.firstSet");

/** `undoName` comes with a removal: what the undo line calls it. */
type Props = { cfg: WidgetsConfig; onSave: (next: WidgetsConfig, undoName?: string) => void };

/** Named sets of widgets: one is in use, the others wait. */
export default function WidgetArrangements({ cfg, onSave }: Props) {
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const now = current(cfg);
  const full = cfg.arrangements.length >= MAX_ARRANGEMENTS;

  function save(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSave(saveAs(cfg, name));
    setNaming(false);
    setName("");
  }

  const start = (id: TemplateId) => {
    const next = adopt(cfg, t(`settings.widgets.set.${id}`), TEMPLATES[id]());
    // The first set, never used, would only be an empty name in the list.
    onSave(now.widgets.length === 0 && !now.name ? removeArrangement(next, now.id) : next);
  };

  return (
    <div className="flex flex-col gap-2">
      {(cfg.arrangements.length > 1 || now.widgets.length > 0) && (
        <div role="group" aria-label={t("settings.widgets.sets")} className="flex flex-wrap items-center gap-1.5">
          {cfg.arrangements.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={a.id === now.id}
              onClick={() => onSave({ ...cfg, current: a.id })}
              className={`${CHIP} ${a.id === now.id ? "border-accent bg-accent font-semibold text-on-accent" : OFF}`}
            >
              {nameOfSet(a)}
            </button>
          ))}
          {naming ? (
            <form onSubmit={save} className="flex items-center gap-1.5">
              <input
                autoFocus
                value={name}
                maxLength={NAME_MAX}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setNaming(false)}
                aria-label={t("settings.widgets.setName")}
                placeholder={t("settings.widgets.setName")}
                className="w-32 rounded-lg border border-line bg-ink px-2 py-0.5 text-xs text-fg outline-none focus:border-accent"
              />
              <button type="submit" className={`${CHIP} ${OFF}`}>
                {t("settings.widgets.setSave")}
              </button>
            </form>
          ) : (
            <button type="button" disabled={full} onClick={() => setNaming(true)} className={`${CHIP} border-dashed ${OFF}`}>
              {t("settings.widgets.saveAs")}
            </button>
          )}
          {cfg.arrangements.length > 1 && (
            <button type="button" onClick={() => onSave(removeArrangement(cfg, now.id), nameOfSet(now))} className={`${CHIP} ${OFF}`}>
              {t("settings.widgets.setRemove", { name: nameOfSet(now) })}
            </button>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-medium text-faint">{t("settings.widgets.templates")}</span>
        {(Object.keys(TEMPLATES) as TemplateId[]).map((id) => (
          <button key={id} type="button" disabled={full} onClick={() => start(id)} className={`${CHIP} ${OFF}`}>
            {t(`settings.widgets.set.${id}`)}
          </button>
        ))}
      </div>
    </div>
  );
}
