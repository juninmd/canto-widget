import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { panelId, tabId, type Tab, type TABS } from "./TabBar";

/** How long after a switch the rows may still cascade in; whatever loads or filters later just appears. */
export const ARRIVING_MS = 1200;

type Props = { tab: Tab; tabs: typeof TABS; vertical: boolean; children: ReactNode };

/** The panel of the open tab. It enters from the side the chosen tab is on, and its rows follow. */
export default function TabPanel({ tab, tabs, vertical, children }: Props) {
  const [shown, setShown] = useState({ tab, side: 0 });
  const at = (id: Tab) => tabs.findIndex((item) => item.id === id);
  if (shown.tab !== tab) setShown({ tab, side: at(tab) >= at(shown.tab) ? 1 : -1 });
  const panel = useRef<HTMLElement>(null);

  // Written straight on the element: a state here would render the whole tab twice per switch.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    el.dataset.arriving = "";
    const timer = setTimeout(() => delete el.dataset.arriving, ARRIVING_MS);
    return () => clearTimeout(timer);
  }, [tab]);

  return (
    <main
      ref={panel}
      id={panelId(tab)}
      key={tab}
      role="tabpanel"
      aria-labelledby={tabId(tab)}
      data-side={shown.side || undefined}
      data-axis={vertical ? "y" : "x"}
      style={{ "--canto-lado": shown.side } as CSSProperties}
      className="canto-page min-h-0 flex-1 p-3 motion-safe:animate-aba motion-reduce:animate-fade"
    >
      {children}
    </main>
  );
}
