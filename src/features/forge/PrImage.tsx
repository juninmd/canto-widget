import { useEffect, useState } from "react";
import { t } from "../../i18n";
import { api } from "../../lib/api";
import type { PrBackend } from "./prApi";
import useModalFocus from "../../components/useModalFocus";
import { CrossIcon } from "../../components/Icons";
import { ImageGlyph } from "./ForgeIcons";

/** Pictures Rust already embedded, by source URL: a description is read again after every action. */
const have = new Map<string, string>();
const failed = new Set<string>();

export const clearPrImages = () => {
  have.clear();
  failed.clear();
};

export function Lightbox({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const dialog = useModalFocus<HTMLDivElement>({ onClose });
  return (
    <div ref={dialog} role="dialog" aria-modal="true" aria-label={alt || t("forge.pr.image")} onClick={onClose} className="fixed inset-0 z-50 grid cursor-zoom-out place-items-center bg-scrim/85 p-3">
      <img src={src} alt={alt} className="max-h-full max-w-full rounded-lg" />
      <button type="button" aria-label={t("forge.pr.imageClose")} onClick={onClose} className="canto-hit absolute right-3 top-3 grid size-8 place-items-center rounded-full border border-edge bg-panel text-fg">
        <CrossIcon />
      </button>
    </div>
  );
}

/** A picture of a description or comment. The CSP blocks remote images, so Rust downloads it from the forge's own hosts. */
export default function PrImage({ back, src, alt, width, linked }: { back: PrBackend; src: string; alt: string; width?: number; linked?: boolean }) {
  const [url, setUrl] = useState(have.get(src) ?? "");
  const [bad, setBad] = useState(failed.has(src));
  const [big, setBig] = useState(false);
  useEffect(() => {
    if (have.has(src) || failed.has(src)) return;
    let live = true;
    back.image(src).then(
      (data) => {
        have.set(src, data);
        if (live) setUrl(data);
      },
      () => {
        failed.add(src);
        if (live) setBad(true);
      },
    );
    return () => {
      live = false;
    };
  }, [src, back]);
  // Inside a link a click belongs to the link: the picture is no button there, and a missing one is its text.
  if (linked && (bad || url)) return bad ? <>{alt || t("forge.pr.image")}</> : <img src={url} alt={alt} width={width} loading="lazy" className="inline-block max-w-full align-middle" />;
  if (bad)
    return (
      <button type="button" onClick={() => void api.openLink(/^https?:\/\//i.test(src) ? src : back.url).catch(() => {})} className="canto-hit inline-flex items-center gap-1 rounded-md border border-edge px-1.5 py-0.5 text-xs text-muted hover:text-fg">
        <ImageGlyph /> {alt ? t("forge.pr.imageFail", { alt }) : t("forge.pr.imageFailBare")}
      </button>
    );
  if (!url) return <span role="img" aria-label={alt || t("forge.pr.image")} className="my-1 block h-16 w-full animate-pulse rounded-lg bg-edge" />;
  return (
    <>
      <button type="button" onClick={() => setBig(true)} aria-label={t("forge.pr.imageOpen", { alt: alt || t("forge.pr.image") })} className={`my-1 max-w-full cursor-zoom-in rounded-lg ${width ? "inline-block align-middle" : "block border border-edge"}`}>
        <img src={url} alt={alt} width={width} loading="lazy" className="block max-h-72 max-w-full rounded-lg object-contain" />
      </button>
      {big && <Lightbox src={url} alt={alt} onClose={() => setBig(false)} />}
    </>
  );
}
