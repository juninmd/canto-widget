import { useEffect, useState } from "react";

/** The `data:` URL of a sealed image: `undefined` while it loads, `null` when it can't be shown. `load` must be stable. */
export function useImageSource(id: string, load: (id: string) => Promise<string>): string | null | undefined {
  const [state, setState] = useState<{ id: string; src: string | null } | null>(null);
  useEffect(() => {
    let live = true;
    load(id).then(
      (src) => live && setState({ id, src }),
      () => live && setState({ id, src: null }),
    );
    return () => {
      live = false;
    };
  }, [id, load]);
  return state?.id === id ? state.src : undefined;
}
