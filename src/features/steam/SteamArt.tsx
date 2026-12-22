import { useSteamImage } from "./useSteamImage";

/** A game's art in any shape (header, cover, banner); without it, the title's initials keep the shape. */
export default function SteamArt({ art, name, className = "" }: { art: string; name: string; className?: string }) {
  const { box, src } = useSteamImage(art);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return (
    <span ref={box} aria-hidden="true" className={`steam-art relative block overflow-hidden bg-raised ${className}`}>
      {src ? (
        <img decoding="async" src={src} alt="" className="canto-cover h-full w-full object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center bg-gradient-to-br from-edge to-ink text-sm font-extrabold tracking-wide text-faint">
          {initials || "?"}
        </span>
      )}
    </span>
  );
}
