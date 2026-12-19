import { t } from "../../i18n";
import SegmentedControl from "../../components/SegmentedControl";
import type { NotesView } from "./useNotesView";

const svg = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

const RowsIcon = () => (
  <svg {...svg}>
    <rect x="3" y="4" width="18" height="6" rx="1.5" />
    <rect x="3" y="14" width="18" height="6" rx="1.5" />
  </svg>
);

const GridIcon = () => (
  <svg {...svg}>
    <rect x="3" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5" />
    <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5" />
  </svg>
);

/** List or two-column grid for the cards. */
export default function NoteViewToggle({ view, onChange }: { view: NotesView; onChange: (view: NotesView) => void }) {
  const label = (v: NotesView) => t(`uiTasksNotes.view.${v}`);
  return (
    <SegmentedControl
      label={t("uiTasksNotes.view.label")}
      value={view}
      onChange={onChange}
      className="self-center"
      options={[
        { value: "list", content: <RowsIcon />, ariaLabel: label("list"), className: "grid size-7 place-items-center" },
        { value: "grid", content: <GridIcon />, ariaLabel: label("grid"), className: "grid size-7 place-items-center" },
      ]}
    />
  );
}
