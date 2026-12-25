import { api } from "../../lib/api";
import { useImageSource } from "../../lib/useImageSource";
import { t } from "../../i18n";

const load = async (id: string) => {
  const url = await api.clipThumb(id);
  if (!url?.startsWith("data:image/png;base64,")) throw new Error("not a thumbnail");
  return url;
};

/** The small version of a copied image; `className` sizes it. Privacy blurs it past recognition. */
export default function ClipThumb({ id, alt, blur, className }: { id: string; alt: string; blur: boolean; className: string }) {
  const src = useImageSource(id, load);
  if (!src) {
    const label = src === undefined ? t("notes.imageLoading") : t("notes.imageUnavailable");
    return (
      <span role="img" aria-label={label} title={label} className={`grid min-h-9 min-w-9 place-items-center rounded bg-edge text-xs text-faint ${src === undefined ? "animate-pulse" : ""}`}>
        {src === null && "?"}
      </span>
    );
  }
  return (
    <span className={`block overflow-hidden rounded ${className}`}>
      <img decoding="async" src={src} alt={alt} draggable={false} className={`max-w-full rounded ${className} ${blur ? "blur-md" : ""}`} />
    </span>
  );
}
