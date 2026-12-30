import { Fragment, type ReactNode } from "react";
import { t } from "../../i18n";
import type { StripConfig, StripItem, StripSnapshot } from "../../lib/api";
import { ICONS } from "./stripIcons";
import { inLabel, levelOf, pillText, shortTitle, type Level } from "./stripModel";

const TONE: Record<Level, string> = { "": "text-fg", warn: "text-warn", danger: "text-danger" };

export type PillLook = Pick<StripConfig, "density" | "icons" | "labels"> & Partial<Pick<StripConfig, "surface" | "dividers">>;

/** Solid is the theme's panel; glass lets the wallpaper through; outline keeps only the line. */
export const SURFACE = {
  solid: "bg-panel shadow-lg",
  glass: "bg-panel/60 shadow-lg backdrop-blur-md",
  outline: "bg-transparent",
} as const;

export type PillDrag = Pick<React.ButtonHTMLAttributes<HTMLButtonElement>, "onPointerDown" | "onPointerMove" | "onPointerUp" | "onPointerCancel">;

type Props = {
  items: StripItem[];
  snap: StripSnapshot | null;
  look: PillLook;
  open?: boolean;
  onToggle?: () => void;
  /** Pointer handlers for dragging the pill along the edge. */
  drag?: PillDrag;
  now?: Date;
  /** Drawn before the numbers. */
  lead?: ReactNode;
  privacy?: boolean;
};

/** The numbers themselves, without the pill around them. */
export function PillItems({ items, snap, look, now, privacy = false }: Pick<Props, "items" | "snap" | "look" | "now" | "privacy">) {
  const mask = privacy ? "blur-sm select-none" : "";
  const shown = snap ? items.flatMap((item) => {
    const text = pillText(item, snap, now);
    return text === null ? [] : [{ item, text }];
  }) : [];
  return (
    <>
      {shown.map(({ item, text }, i) => (
        <Fragment key={item}>
          {i > 0 && look.dividers !== false && <span aria-hidden className="h-3 w-px bg-edge" />}
          <span className={`tnum flex items-center gap-1 ${TONE[levelOf(item, snap!)]}`}>
            {look.icons && <span className="text-muted">{ICONS[item]}</span>}
            {look.labels && <span className="text-faint">{t(`strip.short.${item}`)}</span>}
            {item === "event" && privacy && snap?.event ? (
              <span><span className={mask}>{shortTitle(snap.event.title)} · </span>{inLabel(snap.event.in_min)}</span>
            ) : text}
          </span>
        </Fragment>
      ))}
      {snap && shown.length === 0 && <span className="text-muted">{t("strip.aria")}</span>}
    </>
  );
}

export const pillSize = (look: PillLook) => (look.density === "compact" ? "min-h-6 gap-2 px-2.5 text-[11px]" : "min-h-8 gap-2.5 px-3.5 text-xs");

/** One line of a few numbers; the whole pill is the button, so the target is as big as the pill. */
export default function StripPill({ items, snap, look, open = false, onToggle, drag, now, lead, privacy = false }: Props) {
  return (
    <button
      type="button"
      onClick={onToggle}
      {...drag}
      aria-expanded={open}
      aria-label={t("strip.aria")}
      className={`canto-hit flex flex-wrap items-center gap-y-0 whitespace-nowrap rounded-[17px] border font-medium ${SURFACE[look.surface ?? "solid"]} ${pillSize(look)} ${open ? "border-accent" : "border-edge"}`}
    >
      {lead}
      <PillItems items={items} snap={snap} look={look} now={now} privacy={privacy} />
    </button>
  );
}
