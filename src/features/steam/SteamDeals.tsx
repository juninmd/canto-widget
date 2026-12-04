import { useCallback, useRef } from "react";
import { api } from "../../lib/api";
import { t } from "../../i18n";
import SteamGames from "./SteamGames";

/** The wishlist scan lives in Rust; here it is the page of what is on sale, with the total saved. */
export default function SteamDeals() {
  const page = useRef(0);
  // A "ver mais" still in flight when a refresh restarts the list must not move the new list's page.
  const generation = useRef(0);

  const load = useCallback((force: boolean) => {
    generation.current += 1;
    page.current = 0;
    return api.steamDeals(0, force);
  }, []);

  const loadMore = useCallback(() => {
    const mine = generation.current;
    const next = page.current + 1;
    return api.steamDeals(next, false).then((list) => {
      if (mine === generation.current) page.current = next;
      return list;
    });
  }, []);

  return (
    <SteamGames load={load} loadMore={loadMore} empty={t("steam.deals.empty")} totalSaved rows={6} />
  );
}
