import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { fitRows } from "./checkGroups";

/** More chips than any few lines hold: a list of hundreds is never drawn whole just to be measured. */
const START = 60;

type Options = {
  /** Lines the chips may take. */
  rows: number;
  count: number;
  /** Changes when the chips do, so the measure starts over. */
  id: string;
  /** Opened by the user: everything shows. */
  all: boolean;
  /** One more line is taken when it holds everything: a "+1" would save no room. */
  spare?: boolean;
};

/** How many wrapped chips fit in a few lines at this width, with a "+N" after them. */
export function useFitRows({ rows, count, id, all, spare }: Options) {
  const [width, setWidth] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  // A new width or list starts over; the measure below runs before anything is painted.
  const key = `${width}|${id}`;
  const [fit, setFit] = useState({ key: "", shown: 0 });
  const shown = all ? count : fit.key !== key ? Math.min(count, START) : fit.shown;

  useEffect(() => {
    const el = row.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setWidth(el.offsetWidth));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (all || !row.current) return;
    const tops = [...row.current.children].map((el) => (el as HTMLElement).offsetTop);
    if (spare && shown === count && fitRows(tops, rows + 1) === tops.length) return;
    const cut = fitRows(tops, rows);
    // The "+N" itself may be what wrapped: then one more chip gives it the place.
    if (cut < tops.length) setFit({ key, shown: Math.max(1, Math.min(cut, shown - 1)) });
  }, [all, key, shown, count, rows, spare]);

  return { row, shown };
}
