import type { KeyboardEventHandler, ReactNode, RefObject } from "react";
import { t } from "../i18n";

/** Labels come in only while the rail is hovered, focused or pinned. */
export const RAIL_SHOWN = "hidden group-hover/rail:inline group-has-[:focus-visible]/rail:inline group-data-[pinned=true]/rail:inline";

const WIDTH = {
  160: {
    outer: "data-[pinned=true]:w-[160px]",
    open: "group-hover/rail:w-[160px] group-has-[:focus-visible]/rail:w-[160px] group-data-[pinned=true]/rail:w-[160px]",
  },
  178: {
    outer: "data-[pinned=true]:w-[178px]",
    open: "group-hover/rail:w-[178px] group-has-[:focus-visible]/rail:w-[178px] group-data-[pinned=true]/rail:w-[178px]",
  },
} as const;

type Props = {
  label: string;
  pinned: boolean;
  onPinned: (pinned: boolean) => void;
  width?: keyof typeof WIDTH;
  navRef?: RefObject<HTMLElement | null>;
  sliding?: boolean;
  onKeyDown?: KeyboardEventHandler<HTMLElement>;
  navClassName?: string;
  children: ReactNode;
  indicator?: ReactNode;
};

/** Vertical tab rail shell shared by the app navigation and the forge PR view. */
export default function VerticalRail({
  label,
  pinned,
  onPinned,
  width = 178,
  navRef,
  sliding = false,
  onKeyDown,
  navClassName = "relative flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden [scrollbar-width:none]",
  children,
  indicator,
}: Props) {
  const w = WIDTH[width];
  const pinLabel = pinned ? t("tabs.rail.unpin") : t("tabs.rail.pin");
  return (
    <div data-pinned={pinned} className={`group/rail relative z-30 w-[52px] shrink-0 ${w.outer}`}>
      <div
        className={`canto-rail absolute inset-y-0 left-0 flex w-[52px] flex-col overflow-hidden px-1.5 py-2 transition-[width,box-shadow] motion-reduce:transition-none group-data-[pinned=false]/rail:group-hover/rail:shadow-raised ${w.open}`}
      >
        <nav
          ref={navRef}
          role="tablist"
          aria-orientation="vertical"
          aria-label={label}
          data-sliding={sliding ? "" : undefined}
          onKeyDown={onKeyDown}
          className={navClassName}
        >
          {children}
          {indicator}
        </nav>
        <button
          type="button"
          aria-pressed={pinned}
          title={pinLabel}
          aria-label={pinLabel}
          onClick={() => onPinned(!pinned)}
          className="canto-hit mt-1 flex h-8 w-full shrink-0 items-center gap-3 rounded-lg border-t border-edge px-2.5 text-xs text-faint hover:bg-hover hover:text-fg"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
            <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM9 4v16" />
          </svg>
          <span aria-hidden="true" className={`${RAIL_SHOWN} truncate`}>
            {pinLabel}
          </span>
        </button>
      </div>
    </div>
  );
}
