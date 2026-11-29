import { layoutMermaid } from "./mermaidLayout";
import { t } from "../../i18n";

/** A flowchart from a PR description drawn as SVG in the app's own colors; null when it is not one this can draw. */
export default function MermaidLite({ code }: { code: string }) {
  const d = layoutMermaid(code);
  if (!d) return null;
  const by = new Map(d.nodes.map((n) => [n.id, n]));
  return (
    <div className="overflow-x-auto rounded-lg border border-edge bg-ink p-2">
      <svg viewBox={`0 0 ${d.width} ${d.height}`} width={d.width} role="img" aria-label={t("alert.mermaid")} className="max-w-none font-sans text-[11px]">
        <defs>
          <marker id="mm-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0 0 10 5 0 10z" className="fill-muted" />
          </marker>
        </defs>
        {d.edges.map((e, i) => {
          const a = by.get(e.from)!;
          const b = by.get(e.to)!;
          const x1 = a.x + a.w;
          const y1 = a.y + a.h / 2;
          const x2 = b.x;
          const y2 = b.y + b.h / 2;
          return (
            <g key={i}>
              <path d={`M${x1} ${y1} C${x1 + 26} ${y1} ${x2 - 26} ${y2} ${x2} ${y2}`} fill="none" strokeWidth="1.4" markerEnd="url(#mm-arrow)" className="stroke-muted" />
              {e.label && (
                <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 - 5} textAnchor="middle" className="fill-muted">
                  {e.label}
                </text>
              )}
            </g>
          );
        })}
        {d.nodes.map((n) => {
          const cx = n.x + n.w / 2;
          const cy = n.y + n.h / 2;
          return (
            <g key={n.id}>
              {n.diamond ? (
                <polygon points={`${cx},${n.y} ${n.x + n.w},${cy} ${cx},${n.y + n.h} ${n.x},${cy}`} strokeWidth="1.3" className="fill-panel stroke-accent" />
              ) : (
                <rect x={n.x} y={n.y} width={n.w} height={n.h} rx="7" strokeWidth="1.3" className="fill-panel stroke-edge" />
              )}
              <text x={cx} y={cy + 4} textAnchor="middle" className="fill-fg">
                {n.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
