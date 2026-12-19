import { useCopied } from "../lib/useCopied";
import { t } from "../i18n";
import { CheckIcon, CopyIcon } from "./Icons";

export const copyText = (text: string) => void navigator.clipboard?.writeText(text).catch(() => {});

/** A command or value to read and copy; the button says "copiado" for a moment. */
export function CopyLine({
  text,
  label,
  copiedLabel,
  onError,
}: {
  text: string;
  label?: string;
  copiedLabel?: string;
  onError?: () => void;
}) {
  const [copied, flash] = useCopied();
  const done = copied === text;
  async function copy() {
    try {
      if (!navigator.clipboard) throw new Error("clipboard unavailable");
      await navigator.clipboard.writeText(text);
      flash(text);
    } catch {
      onError?.();
    }
  }
  const name = label ?? t("dev.copy");
  return (
    <div className="flex min-w-0 items-center gap-1 rounded-lg border border-edge/70 bg-ink/45 py-0.5 pl-2.5 pr-0.5 font-mono text-[11px] text-muted">
      <code className="min-w-0 flex-1 truncate select-all" title={text}>
        {text}
      </code>
      <button
        type="button"
        aria-label={name}
        title={done ? (copiedLabel ?? t("dev.copied")) : name}
        onClick={() => void copy()}
        data-copied={done ? "true" : undefined}
        className="canto-hit grid size-6 shrink-0 place-items-center rounded-md text-faint transition-colors hover:bg-hover hover:text-fg"
      >
        {done ? <CheckIcon /> : <CopyIcon />}
      </button>
    </div>
  );
}
