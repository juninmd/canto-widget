import type { CSSProperties } from "react";
import { FRAME_H, FRAME_W, FRAMES, paths, type Mood } from "./sprites";

const STRIPS = Object.fromEntries(Object.entries(FRAMES).map(([mood, frames]) => [mood, paths(frames)])) as Record<Mood, ReturnType<typeof paths>>;

/** The bird itself: every frame of the mood side by side, and `canary.css` slides them past the window. Decorative. */
export default function Canary({ mood, scale = 2 }: { mood: Mood; scale?: number }) {
  const width = FRAMES[mood].length * FRAME_W;
  return (
    <span aria-hidden className="canto-canary" data-mood={mood} style={{ "--canary-px": `${scale}px` } as CSSProperties}>
      <svg viewBox={`0 0 ${width} ${FRAME_H}`} width={width * scale} height={FRAME_H * scale} shapeRendering="crispEdges">
        {STRIPS[mood].map(({ color, d }) => (
          <path key={color} d={d} style={{ fill: color }} />
        ))}
      </svg>
    </span>
  );
}
