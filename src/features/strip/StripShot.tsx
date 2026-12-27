import { useRef, type PointerEvent } from "react";
import { api, type StripShot as Shot } from "../../lib/api";
import { t } from "../../i18n";
import ClipThumb from "../clipboard/ClipThumb";
import { DRAG_SLOP } from "./stripDrag";

const open = () => void api.clipFreshOpen().catch(() => {});

/** The image itself: dragged, it goes to another program; clicked, it opens in the quick clips. */
export function ShotThumb({ shot, privacy }: { shot: Shot; privacy: boolean }) {
  const press = useRef<{ x: number; y: number } | null>(null);
  const free = useRef(false);
  const taken = useRef(false);
  const hold = (e: PointerEvent<HTMLButtonElement>) => {
    press.current = { x: e.clientX, y: e.clientY };
    free.current = false;
    taken.current = false;
    // A quick pull leaves this small target before its first move arrives.
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.buttons === 0) free.current = true;
    // The system keeps the release that ends a drag, so the page takes the next press for a move: this one.
    else if (e.buttons === 1 && free.current && !press.current) hold(e);
    const from = press.current;
    if (!from || Math.hypot(e.clientX - from.x, e.clientY - from.y) < DRAG_SLOP) return;
    press.current = null;
    taken.current = true;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    void api.clipDrag(shot.id).catch(() => {});
  };
  return (
    <button
      type="button"
      data-nav
      aria-label={t("strip.shotOpenLabel")}
      title={t("strip.shotDrag")}
      onPointerDown={(e) => e.button === 0 && hold(e)}
      onPointerMove={move}
      onPointerUp={() => (press.current = null)}
      onPointerLeave={() => (free.current = false)}
      onClick={() => taken.current || open()}
      className="canto-hit shrink-0 cursor-grab touch-none rounded-lg"
    >
      <ClipThumb id={shot.id} alt="" blur={privacy} className="h-6 max-w-[64px] object-cover" />
    </button>
  );
}

export function OpenShot({ className }: { className: string }) {
  return (
    <button type="button" data-nav onClick={open} className={className}>
      {t("strip.shotOpen")}
    </button>
  );
}
