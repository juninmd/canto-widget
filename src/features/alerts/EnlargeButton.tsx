import { ReadingSizeIcon } from "./alertIcons";
import { t } from "../../i18n";

/** Enlarges the alert to read all of it, and back. */
export default function EnlargeButton({ big, onBig }: { big?: boolean; onBig: () => void }) {
  const label = t(big ? "alert.desc.collapse" : "alert.desc.expand");
  return (
    <button type="button" data-enlarge aria-pressed={!!big} aria-label={label} title={label} onClick={onBig} className="grid size-7 shrink-0 place-items-center rounded-lg text-faint transition hover:bg-edge hover:text-fg">
      <ReadingSizeIcon open={!!big} />
    </button>
  );
}
