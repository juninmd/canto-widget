/** The creator's mark from the leaderboard (a `data:` URL), or its initial when the page gave none. */
export default function CreatorLogo({ src, name, size = 20 }: { src?: string; name: string; size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className="grid shrink-0 place-items-center overflow-hidden rounded-[0.25rem] border border-edge bg-white text-[10px] font-bold text-neutral-700"
    >
      {src ? <img src={src} alt="" className="size-[78%] object-contain" /> : (name.trim().slice(0, 1) || "?").toUpperCase()}
    </span>
  );
}
