import { useEffect, useState } from "react";
import { announce, useAnnounced } from "./crossWindow";

const PRIVACY_EVENT = "canto://privacy";
/** How long the other window may take to answer before the content shows anyway. */
const ANSWER_MS = 800;

/** Session-only on purpose: forgetting it was left on only over-blurs, never under-protects on the next open. */
export function usePrivacyMode() {
  const [privacy, setPrivacy] = useState(false);
  useEffect(() => announce(PRIVACY_EVENT, () => privacy).stop, [privacy]);
  return { privacy, togglePrivacy: () => setPrivacy((v) => !v) };
}

/** The widget's choice as another window sees it; hidden until the answer comes, so nothing flashes on a shared screen. */
export function useSharedPrivacy(): boolean {
  const told = useAnnounced<boolean | null>(PRIVACY_EVENT, null);
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setWaited(true), ANSWER_MS);
    return () => clearTimeout(id);
  }, []);
  return told ?? !waited;
}
