import type { ReactNode } from "react";
import type { ModelRow } from "../../lib/api";
import { t } from "../../i18n";
import { formatReleased, type ModelGroup } from "./models";
import CreatorLogo from "./CreatorLogo";

type Props = { groups: ModelGroup[]; logos: Record<string, string>; item: (row: ModelRow, index: number, level?: boolean) => ReactNode };

/** One entry per model with each reasoning level under it; a model with a single mode stays a plain row. */
export default function ModelGroups({ groups, logos, item }: Props) {
  return (
    <ol className="flex flex-col gap-2.5">
      {groups.map((g, i) => {
        const lead = g.rows[0];
        if (g.rows.length === 1) return item(lead, i);
        const meta = [lead.creator, lead.released && formatReleased(lead.released), t("models.levels", { n: g.rows.length })].filter(Boolean).join(" · ");
        return (
          <li key={g.id} data-group={g.id} className="overflow-hidden rounded-xl border border-edge bg-ink/40">
            <div className="flex min-w-0 items-center gap-2 border-b border-edge px-2.5 py-2">
              <CreatorLogo src={lead.logo ? logos[lead.logo] : undefined} name={lead.creator || g.name} />
              <div className="min-w-0">
                <div className="truncate text-xs font-semibold text-fg">{g.name}</div>
                <div className="truncate text-[10px] text-faint">{meta}</div>
              </div>
            </div>
            <ol aria-label={g.name} className="flex flex-col">
              {g.rows.map((r, k) => item(r, i + k, true))}
            </ol>
          </li>
        );
      })}
    </ol>
  );
}
