import type { ReactNode } from "react";
import Accordion from "../../components/Accordion";
import { BellIcon, ClipboardIcon, ImageIcon, LockIcon, WindowIcon } from "../../components/Icons";

/** Each group wears a color, so the long list reads as a few places, not one wall of text. */
const LOOK: Record<string, { icon: ReactNode; tint: string }> = {
  appearance: { icon: <ImageIcon />, tint: "var(--color-cat-chat)" },
  notifications: { icon: <BellIcon on />, tint: "var(--color-warn)" },
  privacy: { icon: <LockIcon />, tint: "var(--color-cat-games)" },
  data: { icon: <ClipboardIcon />, tint: "var(--color-cat-meet)" },
  app: { icon: <WindowIcon />, tint: "var(--color-accent)" },
};

type Props = { id: string; title: string; open: boolean; onToggle: () => void; children: ReactNode };

/** One settings group: a card whose header opens and closes it on click. */
export default function SettingsGroup({ id, title, open, onToggle, children }: Props) {
  const look = LOOK[id];
  return (
    <Accordion
      id={`settings-${id}`}
      open={open}
      onToggle={onToggle}
      className="overflow-hidden rounded-2xl border border-edge bg-ink/40 shadow-sm"
      buttonClassName="min-h-[44px] gap-2.5 px-3 py-2 text-sm font-semibold text-fg hover:bg-hover"
      panelClassName="flex flex-col gap-5 border-t border-edge px-3 pb-3 pt-3"
      title={
        <>
          {look && (
            <span
              aria-hidden="true"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
              style={{ color: look.tint, background: `color-mix(in srgb, ${look.tint} 16%, transparent)` }}
            >
              {look.icon}
            </span>
          )}
          <span className="min-w-0 flex-1 truncate">{title}</span>
        </>
      }
    >
      {children}
    </Accordion>
  );
}
