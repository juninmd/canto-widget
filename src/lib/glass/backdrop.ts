import { api } from "../api";
import { subscribeSkin } from "../theme";
import { subscribeWindowShown, windowShown } from "../windowShown";
import { paintSeed, saveSeed } from "./apply";
import { blurred, WIDTH } from "./blur";
import { hex, type Rgb } from "./color";
import { glassAlpha, seedFrom, solidGlass, tokensFor, type Tone } from "./palette";

const root = document.documentElement;
const VARS = ["--canto-wall", "--canto-wall-size", "--canto-wall-pos", "--canto-glass-alpha", "--canto-glass-solid"];

let wall: Rgb[] | null = null;
/** The last stamp tried, readable or not: a picture that can't be decoded isn't read again on every show. */
let seen: string | null = null;
let busy = false;

const tone = () => root.dataset.tone as Tone | undefined;

/** Covers the monitor, as the "fill" fit does: what sticks out of the shorter side is cut evenly. */
async function decode(bytes: ArrayBuffer): Promise<Rgb[]> {
  const image = await createImageBitmap(new Blob([bytes]));
  const height = Math.max(1, Math.round((WIDTH * screen.height) / screen.width));
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height });
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  const scale = Math.max(WIDTH / image.width, height / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  ctx.drawImage(image, (WIDTH - w) / 2, (height - h) / 2, w, h);
  image.close();
  const { data } = ctx.getImageData(0, 0, WIDTH, height);
  return Array.from({ length: WIDTH * height }, (_, i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]] as const);
}

function toUrl(pixels: Rgb[]): string {
  const canvas = Object.assign(document.createElement("canvas"), { width: WIDTH, height: pixels.length / WIDTH });
  const ctx = canvas.getContext("2d")!;
  pixels.forEach((p, i) => {
    ctx.fillStyle = hex(p);
    ctx.fillRect(i % WIDTH, Math.floor(i / WIDTH), 1, 1);
  });
  return `url(${canvas.toDataURL("image/png")})`;
}

function paint() {
  const now = tone();
  if (!now || !wall) return VARS.forEach((v) => root.style.removeProperty(v));
  const seed = seedFrom(wall);
  saveSeed(seed);
  paintSeed(now, seed);
  root.style.setProperty("--canto-wall", toUrl(wall));
  const tokens = tokensFor(seed, now);
  const alpha = glassAlpha(wall, tokens, now);
  root.style.setProperty("--canto-glass-alpha", String(alpha));
  root.style.setProperty("--canto-glass-solid", hex(solidGlass(wall, tokens, alpha)));
}

/** The picture stays still on the monitor while the window slides over it. */
async function place() {
  if (!tone() || !wall) return;
  const { getCurrentWindow, currentMonitor } = await import("@tauri-apps/api/window");
  const [at, monitor] = await Promise.all([getCurrentWindow().innerPosition(), currentMonitor()]);
  if (!monitor) return;
  const px = (v: number) => `${Math.round(v / monitor.scaleFactor)}px`;
  root.style.setProperty("--canto-wall-size", `${px(monitor.size.width)} ${px(monitor.size.height)}`);
  root.style.setProperty("--canto-wall-pos", `${px(monitor.position.x - at.x)} ${px(monitor.position.y - at.y)}`);
}

/** Asks for the stamp each time the widget shows and reads the picture only when it changed. */
export async function refreshBackdrop(): Promise<void> {
  if (!tone() || busy || !windowShown()) return;
  busy = true;
  try {
    const stamp = await api.wallpaperStamp();
    if (stamp !== seen) {
      seen = stamp;
      wall = null;
      if (stamp) wall = blurred(await decode(await api.wallpaperRead()), WIDTH);
      paint();
    }
    await place();
  } catch {
    // An unreadable picture (a video wallpaper, a format the webview lacks): the skin stays on its solid panel.
    paint();
  } finally {
    busy = false;
  }
}

/** Only the main window has the glass behind it; the others just take the color from storage. */
export function followWallpaper(): void {
  const refresh = () => void refreshBackdrop();
  subscribeSkin(() => {
    paint();
    refresh();
  });
  subscribeWindowShown(refresh);
  window.addEventListener("focus", refresh);
  let frame = 0;
  const moved = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => void place().catch(() => {}));
  };
  void import("@tauri-apps/api/window")
    .then(({ getCurrentWindow }) => Promise.all([getCurrentWindow().onMoved(moved), getCurrentWindow().onScaleChanged(moved)]))
    .catch(() => {});
  refresh();
}
