import { t } from "../i18n";

/** "compacto": one column with the secondary lines tucked away. A pressed button, so a screen reader hears the state. */
export default function CompactToggle({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      title={t("browse.compactHint")}
      className={`canto-hit h-7 shrink-0 rounded-lg border px-2 text-[11px] transition-colors ${
        on ? "border-accent bg-accent/15 text-accent-text" : "border-edge bg-ink/60 text-muted hover:bg-hover hover:text-fg"
      }`}
    >
      {t("browse.compact")}
    </button>
  );
}
