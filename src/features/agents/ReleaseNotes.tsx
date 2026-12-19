import { useMemo, useState } from "react";
import { t } from "../../i18n";
import { ChevronIcon } from "../../components/Icons";
import { notesPreview, sanitizeNotes } from "./agents";

/** Sanitized release notes: a short preview until the user opens the whole changelog. */
export default function ReleaseNotes({ notes }: { notes: string }) {
  const text = useMemo(() => sanitizeNotes(notes), [notes]);
  const [open, setOpen] = useState(false);
  if (!text) return null;
  const { preview, truncated } = notesPreview(text);
  return (
    <div className="rounded-lg border border-edge/70 bg-ink/30 px-2.5 py-2">
      <div className="flex items-center gap-2">
        <span className="min-w-0 flex-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-faint">
          {t("agents.notes.title")}
        </span>
        {truncated && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className="canto-hit inline-flex min-h-[22px] shrink-0 items-center gap-1 rounded-md px-1.5 text-[10.5px] font-medium text-muted transition-colors hover:bg-hover hover:text-fg"
          >
            <span aria-hidden="true" className={open ? "rotate-90 transition-transform" : "transition-transform"}>
              <ChevronIcon dir="right" />
            </span>
            {open ? t("agents.notes.hide") : t("agents.notes.show")}
          </button>
        )}
      </div>
      <p className="mt-1 whitespace-pre-wrap break-words text-[10.5px] leading-snug text-muted">
        {open || !truncated ? text : `${preview}\n…`}
      </p>
    </div>
  );
}
