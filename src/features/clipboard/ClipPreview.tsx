import type { ReactNode } from "react";
import type { ClipItem } from "../../lib/api";
import { t } from "../../i18n";
import { timeAgo } from "../../lib/time";
import ClipThumb from "./ClipThumb";
import { clipKind, clipLine, compactCount, imageLabel, itemKind, KIND_LABEL, sizeLabel } from "./clip";

/** Indented for reading; what Enter copies stays exactly as it was copied. */
export function readable(preview: string): string {
  // A number past what JavaScript holds exactly would come back changed.
  if (clipKind(preview) !== "json" || /\d{16}/.test(preview)) return preview;
  return JSON.stringify(JSON.parse(preview), null, 2);
}

/** The chosen item, big enough to tell it from its neighbors before copying. */
export default function ClipPreview({ item, privacy, action }: { item: ClipItem; privacy: boolean; action: ReactNode }) {
  const kind = itemKind(item);
  const mask = privacy ? "blur-sm select-none" : "";
  const shown = Array.from(item.preview).length;
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
      {/* Reachable by keyboard so a long preview can be scrolled. */}
      <div tabIndex={0} role="region" aria-label={t("clips.preview")} data-clip-preview={kind} className="min-h-0 flex-1 overflow-auto rounded-lg bg-ink/60 p-3 outline-none focus-visible:ring-2 focus-visible:ring-accent">
        {kind === "image" ? (
          <ClipThumb id={item.id} alt={clipLine(item)} blur={privacy} className="mx-auto w-fit" />
        ) : kind === "color" ? (
          <div className="flex h-full flex-col gap-2">
            <div className={`min-h-16 flex-1 rounded-lg border border-line ${mask}`} style={{ background: item.preview.trim() }} />
            <span className={`text-center font-mono text-xs text-fg ${mask}`}>{item.preview.trim()}</span>
          </div>
        ) : kind === "code" || kind === "json" ? (
          <pre className={`w-max font-mono text-[11px] leading-relaxed text-fg ${mask}`}>{readable(item.preview)}</pre>
        ) : (
          <p className={`whitespace-pre-wrap text-[13px] leading-relaxed ${kind === "link" ? "break-all text-accent-text" : "break-words text-fg"} ${mask}`}>{item.preview}</p>
        )}
      </div>
      <div className="flex items-center gap-2 text-[11px] text-muted">
        <span className="min-w-0 flex-1">
          <span className="first-letter:uppercase">{KIND_LABEL[kind]}</span> · {item.image ? imageLabel(item.image) : sizeLabel(item.chars)} · {timeAgo(item.copied_at)}
          {item.truncated ? (
            <span className="block text-warn">{t("clipboard.copyTruncatedTitle", { size: sizeLabel(item.kept) })}</span>
          ) : (
            item.chars > shown && <span className="block text-faint">{t("clips.partial", { n: compactCount(shown) })}</span>
          )}
        </span>
        {action}
      </div>
    </div>
  );
}
