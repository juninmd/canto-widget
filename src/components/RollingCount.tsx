import { useState, type CSSProperties } from "react";

/** A count that rolls up or down when it changes; the first value stays still. */
export default function RollingCount({ value, className = "" }: { value: number; className?: string }) {
  const [seen, setSeen] = useState({ value, turns: 0, rising: true });
  if (seen.value !== value) setSeen({ value, turns: seen.turns + 1, rising: value > seen.value });
  return (
    <span
      key={seen.turns}
      data-rolled={seen.turns > 0 ? (seen.rising ? "up" : "down") : undefined}
      className={seen.turns > 0 ? `${className} canto-rola` : className}
      style={{ "--canto-rumo": seen.rising ? 1 : -1 } as CSSProperties}
    >
      {value}
    </span>
  );
}
