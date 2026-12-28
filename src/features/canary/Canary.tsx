import { FRAME_H, FRAME_W, FRAMES, paths, type Mood } from "./sprites";

const STRIPS = Object.fromEntries(Object.entries(FRAMES).map(([mood, frames]) => [mood, paths(frames)])) as Record<Mood, ReturnType<typeof paths>>;

/** The bird itself: every frame of the mood side by side, and `canary.css` slides them past the window. Decorative. */
export default function Canary({ mood }: { mood: Mood }) {
  const width = FRAMES[mood].length * FRAME_W;
  return (
    <span aria-hidden className="canto-canary" data-mood={mood}>
      <svg viewBox={`0 0 ${width} ${FRAME_H}`} width={width * 2} height={FRAME_H * 2} shapeRendering="crispEdges">
        {STRIPS[mood].map(({ color, d }) => (
          <path key={color} d={d} style={{ fill: color }} />
        ))}
      </svg>
    </span>
  );
}
