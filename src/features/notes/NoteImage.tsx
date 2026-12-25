import { api } from "../../lib/api";
import { useImageSource } from "../../lib/useImageSource";
import { isSafeImageUrl } from "./noteImages";
import { t } from "../../i18n";

const load = async (id: string) => {
  const url = await api.noteImageGet(id);
  if (!isSafeImageUrl(url)) throw new Error("not an image URL");
  return url;
};

/** Loads a sealed note image on demand; missing (backup restored elsewhere, other machine) degrades to a label. */
export default function NoteImage({ id, alt, thumb = false }: { id: string; alt: string; thumb?: boolean }) {
  const src = useImageSource(id, load);
  if (thumb) {
    const box = "size-12 shrink-0 rounded border border-edge";
    if (src === undefined) return <span role="img" aria-label={t("notes.imageLoading")} className={`${box} animate-pulse bg-edge`} />;
    if (!src) {
      return (
        <span role="img" aria-label={t("notes.imageUnavailable")} title={t("notes.imageUnavailable")} className={`${box} grid place-items-center border-dashed text-faint`}>
          ?
        </span>
      );
    }
    return <img decoding="async" src={src} alt={alt || t("notes.imageLabel")} className={`${box} object-cover`} />;
  }
  if (src === undefined) return <span className="text-xs text-faint">{t("notes.imageLoading")}</span>;
  if (!src) {
    return (
      <span role="img" aria-label={t("notes.imageUnavailable")} className="inline-block rounded border border-dashed border-line px-2 py-1 text-xs text-faint">
        {t("notes.imageUnavailable")}
      </span>
    );
  }
  return <img decoding="async" src={src} alt={alt || t("notes.imageLabel")} className="my-1 block max-h-64 max-w-full rounded border border-edge" />;
}
