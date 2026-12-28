import { useState } from "react";
import type { WidgetContext, WidgetsConfig } from "../../lib/api";
import { t } from "../../i18n";
import { CONTEXT_IDS, CONTEXTS, nameOf } from "../widgets/catalog";
import { CONTEXT_ICONS } from "../widgets/widgetIcons";
import { SettingsSection } from "./SettingsSection";
import WidgetArrangements from "./WidgetArrangements";
import WidgetEditor from "./WidgetEditor";
import WidgetList from "./WidgetList";
import { add, current, duplicate, MAX_WIDGETS, remove, restore } from "./widgetsModel";
import { useEdited } from "./widgetTarget";
import { useSectionError } from "./useSectionError";
import { useWidgetsConfig } from "./useWidgetsConfig";

const BUTTON = "canto-hit rounded-lg border border-edge bg-ink/60 px-2.5 py-1 text-xs text-muted hover:border-accent hover:text-fg";

export default function WidgetsSection({ onError }: { onError: (m: string) => void }) {
  const { error, fail, clear } = useSectionError(onError);
  const { cfg, supported, peek, home, monitors, save, saveWidget, togglePeek } = useWidgetsConfig(fail, clear);
  const [edited, setEdited] = useEdited();
  /** What there was before a removal, and what to call it. */
  const [undo, setUndo] = useState<{ cfg: WidgetsConfig; name: string } | null>(null);

  const title = t("settings.widgets.title");
  if (!cfg) return <SettingsSection title={title} error={error}>{null}</SettingsSection>;
  if (!supported) {
    return (
      <SettingsSection title={title} error={error}>
        <p className="text-xs leading-snug text-muted">{t("settings.widgets.unsupported")}</p>
      </SettingsSection>
    );
  }

  const widgets = current(cfg).widgets;
  const widget = widgets.find((w) => w.id === edited);
  const full = widgets.length >= MAX_WIDGETS;
  /** Shows the widget that was just made, so it can be shaped right away. */
  const made = (next: { cfg: WidgetsConfig; id: string } | null) => {
    if (!next) return;
    save(() => next.cfg);
    setUndo(null);
    setEdited(next.id);
  };

  if (widget) {
    return (
      <SettingsSection title={nameOf(widget)} error={error}>
        <WidgetEditor
          widget={widget}
          widgets={widgets}
          monitors={monitors}
          home={home}
          full={full}
          onChange={(patch) => saveWidget({ ...widget, ...patch })}
          onBack={() => setEdited(null)}
          onDuplicate={() => made(duplicate(cfg, widget.id, `${nameOf(widget)} 2`))}
          onRemove={() => {
            setUndo({ cfg, name: nameOf(widget) });
            setEdited(null);
            save((c) => remove(c, widget.id));
          }}
        />
      </SettingsSection>
    );
  }

  return (
    <SettingsSection title={title} error={error}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.widgets.hint")}</p>
      <WidgetArrangements cfg={cfg} onSave={(next, undoName) => {
        setUndo(undoName === undefined ? null : { cfg, name: undoName });
        save(() => next);
      }} />
      {undo && (
        <p role="status" className="flex items-center gap-2 text-xs text-muted">
          {t("settings.widgets.removed", { name: undo.name })}
          <button
            type="button"
            className={BUTTON}
            onClick={() => {
              save((c) => restore(c, undo.cfg));
              setUndo(null);
            }}
          >
            {t("settings.widgets.undo")}
          </button>
        </p>
      )}
      {widgets.length > 0 && (
        <>
          <WidgetList widgets={widgets} onOpen={setEdited} onChange={saveWidget} />
          <button type="button" aria-pressed={peek} onClick={togglePeek} className={`${BUTTON} self-start ${peek ? "border-accent text-fg" : ""}`}>
            {t(peek ? "settings.widgets.unpeek" : "settings.widgets.peek")}
          </button>
        </>
      )}
      <h4 className="text-xs font-semibold text-fg">{t("settings.widgets.add")}</h4>
      <div className="grid grid-cols-2 gap-1.5">
        {CONTEXT_IDS.map((c: WidgetContext) => {
          const n = widgets.filter((w) => w.context === c).length;
          return (
            <button
              key={c}
              type="button"
              disabled={full}
              onClick={() => made(add(cfg, c))}
              className="flex min-h-[36px] items-center gap-2 rounded-xl border border-edge bg-ink/40 px-2.5 text-left text-xs font-medium text-fg hover:border-accent disabled:opacity-40"
            >
              <span style={{ color: CONTEXTS[c].tint }}>{CONTEXT_ICONS[c]}</span>
              <span className="min-w-0 flex-1 truncate">{t(`widgets.context.${c}`)}</span>
              {n > 0 && <span className="tnum text-[11px] text-faint">{n}</span>}
            </button>
          );
        })}
      </div>
      {full && <p className="text-[11px] text-faint">{t("settings.widgets.full", { n: String(MAX_WIDGETS) })}</p>}
    </SettingsSection>
  );
}
