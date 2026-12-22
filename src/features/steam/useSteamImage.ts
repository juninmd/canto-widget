import { useEffect, useRef, useState } from "react";
import { api } from "../../lib/api";

/**
 * A Steam image for the element that holds `box`. Rust hands it over as a `data:` URL, since the CSP allows no remote
 * image; it is asked for only when the box is about to be seen. Empty while it loads, or when Steam has none.
 */
export function useSteamImage(art: string) {
  const box = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState("");
  const [near, setNear] = useState(false);

  useEffect(() => {
    setSrc("");
    if (!art) return;
    if (typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const el = box.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [art]);

  useEffect(() => {
    if (!art || !near) return;
    let live = true;
    api
      .steamImage(art)
      .then((data) => {
        // Defense in depth: Rust only ever returns a small raster, but the prefix is checked here too.
        if (live && data.startsWith("data:image/")) setSrc(data);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [art, near]);

  return { box, src };
}
