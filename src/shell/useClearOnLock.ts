import { useEffect } from "react";
import { savePicked, readPicked } from "../features/agenda/agendaPicked";
import { clearBriefCache } from "../features/brief/useBrief";
import { clearPrInfo } from "../features/alerts/prInfo";
import { clearForgeCache } from "../features/forge/forgeCache";
import { clearReposCache } from "../features/forge/useRepos";
import { forgetPages } from "../features/google/driveCache";

/** Webview-memory caches must not outlive the vault session: a locked vault shows nothing from the last one. */
export function useClearOnLock(unlocked: boolean) {
  useEffect(() => {
    if (unlocked) return;
    clearForgeCache();
    clearReposCache();
    clearBriefCache();
    clearPrInfo();
    forgetPages();
    if (readPicked() !== null) savePicked(null);
  }, [unlocked]);
}
