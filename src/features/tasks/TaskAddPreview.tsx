import { t } from "../../i18n";
import { PRIORITY_LABEL } from "./priority";
import type { QuickAddPreview } from "./quickAddPreview";

const CHIP = "rounded-md bg-edge px-1.5 text-[11px] text-accent-text";

type Props = { preview: QuickAddPreview };

/** Read-only chips for what the quick-add parser understood from the current line. */
export default function TaskAddPreview({ preview }: Props) {
  const { day, time, priority } = preview;
  const chips = [day, time, priority ? PRIORITY_LABEL[priority] : null].filter((chip): chip is string => chip !== null);
  if (!chips.length) return null;
  return (
    <div role="status" aria-label={t("tasks.addPreview")} className="flex flex-wrap items-center gap-1 text-[11px] text-faint">
      <span>{t("tasks.addPreview")}</span>
      {chips.map((chip, index) => (
        <span key={chip} className="inline-flex items-center gap-1">
          {index > 0 && <span aria-hidden="true">·</span>}
          <span className={CHIP}>{chip}</span>
        </span>
      ))}
    </div>
  );
}
