import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { setToggleLabel, useToggleLabel } from "../../lib/toggleLabel";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";
import { useSectionError } from "./useSectionError";
import { acceleratorFromEvent } from "../../lib/accelerator";

export default function ShortcutsSection({ onOpen, onError }: { onOpen: () => void; onError?: (m: string) => void }) {
  const label = useToggleLabel();
  const [capturing, setCapturing] = useState(false);
  const [saving, setSaving] = useState(false);
  const { error, fail, clear } = useSectionError(onError ?? (() => {}));

  async function save(accelerator: string) {
    setSaving(true);
    clear();
    try {
      const info = await api.toggleShortcutSet(accelerator);
      setToggleLabel(info.accelerator === info.default ? null : info.accelerator);
    } catch (e) {
      fail(e);
    } finally {
      setSaving(false);
    }
  }

  // Capturing in the capture phase keeps the pressed combination from also acting on the settings screen.
  useEffect(() => {
    if (!capturing) return;
    const onKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") return setCapturing(false);
      const accelerator = acceleratorFromEvent(e);
      if (!accelerator) return;
      setCapturing(false);
      void save(accelerator);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [capturing]);

  const button = "canto-hit min-h-7 rounded-lg border border-edge bg-panel px-3 py-1.5 text-xs font-medium text-fg transition-colors hover:border-line hover:bg-hover disabled:opacity-40";
  return (
    <SettingsSection title={t("settings.shortcuts.title")} error={error}>
      <div className="flex flex-col gap-1.5 rounded-xl border border-edge bg-ink/40 px-3 py-2.5">
        <p className="text-xs leading-relaxed text-muted">
          {t("settings.shortcutHint.before")}{" "}
          <kbd className="rounded-md border border-line/60 bg-panel px-1.5 py-0.5 font-mono text-[11px] font-medium text-fg">{label}</kbd>{" "}
          {t("settings.shortcutHint.middle")}{" "}
          <kbd className="rounded-md border border-line/60 bg-panel px-1.5 py-0.5 font-mono text-[11px] font-medium text-fg">?</kbd>{" "}
          {t("settings.shortcutHint.after")}
        </p>
        <p className="text-[11px] leading-snug text-faint">{t("settings.shortcuts.reserved")}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={saving}
          onClick={() => setCapturing((on) => !on)}
          className={
            capturing
              ? "canto-hit min-h-7 rounded-lg border border-accent bg-accent/15 px-3 py-1.5 text-xs font-medium text-fg"
              : button
          }
        >
          {capturing ? t("settings.shortcuts.press") : t("settings.shortcuts.change")}
        </button>
        <button type="button" disabled={saving} onClick={() => void save("")} className={button}>
          {t("settings.shortcuts.reset")}
        </button>
        <button type="button" onClick={onOpen} className={button}>
          {t("settings.shortcuts.open")}
        </button>
      </div>
    </SettingsSection>
  );
}
