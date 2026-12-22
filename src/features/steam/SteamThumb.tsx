import { useSteamImage } from "./useSteamImage";

/** The capsule of one row; without the art, the initial keeps the row aligned. */
export default function SteamThumb({ art, name }: { art: string; name: string }) {
  const { box, src } = useSteamImage(art);
  return (
    <span
      ref={box}
      aria-hidden="true"
      className="canto-thumb flex h-9 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-edge bg-raised"
    >
      {src ? (
        <img loading="lazy" decoding="async" src={src} alt="" className="canto-cover h-full w-full object-cover" />
      ) : (
        <span className="text-xs font-semibold text-faint">{(name.trim()[0] ?? "?").toUpperCase()}</span>
      )}
    </span>
  );
}
