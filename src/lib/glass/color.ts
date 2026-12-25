export type Rgb = readonly [number, number, number];

const toLinear = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toByte = (v: number) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)));

export function luminance([r, g, b]: Rgb): number {
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/** WCAG 2.x contrast. */
export function ratio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** `top` at `alpha` over `under`, the way the browser blends sRGB. */
export const over = (top: Rgb, under: Rgb, alpha: number): Rgb =>
  [0, 1, 2].map((i) => top[i] * alpha + under[i] * (1 - alpha)) as unknown as Rgb;

/** Chroma and hue (degrees) in OKLab, where equal steps look equal. */
export function chromaHue(c: Rgb): { chroma: number; hue: number } {
  const [r, g, b] = c.map(toLinear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { chroma: Math.hypot(A, B), hue: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

/** An OKLCH color as sRGB; what falls outside the gamut is clipped, so check contrast on the result. */
export function oklch(light: number, chroma: number, hue: number): Rgb {
  const h = (hue * Math.PI) / 180;
  const A = chroma * Math.cos(h);
  const B = chroma * Math.sin(h);
  const l = (light + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (light - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (light - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [
    toByte(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    toByte(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    toByte(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s),
  ];
}

export const hex = (c: Rgb) => `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
export const parseHex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as unknown as Rgb;
