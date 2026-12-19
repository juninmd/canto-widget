import { t } from "../../i18n";
import { useCopied } from "../../lib/useCopied";

export const BTN = "canto-hit min-h-7 rounded-lg border border-edge bg-panel px-2.5 text-xs text-muted transition-colors hover:border-line hover:bg-hover hover:text-fg disabled:opacity-45";
const PRIMARY = "canto-hit min-h-7 rounded-lg border border-accent bg-accent/15 px-3 text-xs font-medium text-fg transition-colors hover:bg-accent/25";

/** Copy button that says "copied" for a moment; a blocked clipboard just leaves the text selectable. */
export function CopyButton({ text, label, text2, primary }: { text: string; label?: string; text2?: string; primary?: boolean }) {
  const [copied, flash] = useCopied();
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      flash("ok");
    } catch {
      /* the text is on screen: the user can select it */
    }
  }
  return (
    <button type="button" onClick={() => void copy()} className={primary ? PRIMARY : BTN} aria-label={label}>
      {copied ? t("settings.mcp.copied") : (text2 ?? t("settings.mcp.copy"))}
    </button>
  );
}
