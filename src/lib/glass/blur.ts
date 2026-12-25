import type { Rgb } from "./color";

/** Small on purpose: scaled back up to the monitor it is the blur, with no filter for the GPU to redo each frame. */
export const WIDTH = 64;
const PASSES = 3;
const RADIUS = 3;
const SATURATION = 1.4;

/** Three box passes are close to a gaussian; edges repeat, so the border doesn't darken. */
export function blurred(pixels: readonly Rgb[], width: number): Rgb[] {
  const height = pixels.length / width;
  let now = pixels.map(vivid);
  for (let pass = 0; pass < PASSES; pass++) {
    now = box(now, width, height, 1, 0);
    now = box(now, width, height, 0, 1);
  }
  return now.map((c) => c.map(Math.round) as unknown as Rgb);
}

function vivid(c: Rgb): Rgb {
  const gray = (c[0] + c[1] + c[2]) / 3;
  return c.map((v) => Math.min(255, Math.max(0, gray + (v - gray) * SATURATION))) as unknown as Rgb;
}

function box(from: readonly Rgb[], width: number, height: number, dx: number, dy: number): Rgb[] {
  const clamp = (v: number, max: number) => Math.min(max - 1, Math.max(0, v));
  return from.map((_, i) => {
    const sum = [0, 0, 0];
    for (let k = -RADIUS; k <= RADIUS; k++) {
      const p = from[clamp((i % width) + k * dx, width) + clamp(Math.floor(i / width) + k * dy, height) * width];
      for (let j = 0; j < 3; j++) sum[j] += p[j];
    }
    return sum.map((v) => v / (RADIUS * 2 + 1)) as unknown as Rgb;
  });
}
