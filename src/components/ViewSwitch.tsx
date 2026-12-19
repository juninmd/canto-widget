import { t } from "../i18n";
import { GridIcon, ListIcon, TableIcon } from "./Icons";
import SegmentedControl from "./SegmentedControl";

export type BrowseView = "list" | "grid" | "table";

const ICON: Record<BrowseView, () => React.JSX.Element> = { list: ListIcon, grid: GridIcon, table: TableIcon };

type Props<V extends BrowseView> = { value: V; options: readonly V[]; onChange: (view: V) => void };

/** List, grid or table: the same control in every tab, with the choice kept per tab by `useViewPref`. */
export default function ViewSwitch<V extends BrowseView>({ value, options, onChange }: Props<V>) {
  if (options.length < 2) return null;
  return (
    <SegmentedControl
      label={t("browse.view.label")}
      value={value}
      onChange={onChange}
      className="self-center"
      options={options.map((view) => {
        const name = t(`browse.view.${view}`);
        return { value: view, content: ICON[view](), ariaLabel: name, className: "grid size-7 place-items-center" };
      })}
    />
  );
}
