import { useEffect, useMemo, useRef, useState } from "react";
import { api, errText, type AgendaItem, type ForgeOpened, type VaultPeriod } from "../../lib/api";
import { periodBounds, type Bounds } from "./period";

export const EMPTY_PERIOD: VaultPeriod = { done: [], done_total: 0, notes: [], notes_total: 0 };

export type PeriodState = {
  bounds: Bounds;
  vault: VaultPeriod | null;
  agenda: { items: AgendaItem[]; error?: string } | null;
  forges: ForgeOpened | null;
};

/** Vault, agenda and forges of a week or month, each loading on its own: a missing one only leaves its part out. */
export function usePeriodData(period: "week" | "month", today: string, onError: (m: string) => void): PeriodState {
  const bounds = useMemo(() => periodBounds(period, today), [period, today]);
  const [vault, setVault] = useState<VaultPeriod | null>(null);
  const [agenda, setAgenda] = useState<PeriodState["agenda"]>(null);
  const [forges, setForges] = useState<ForgeOpened | null>(null);
  // A parent re-render hands a new onError; that must not refetch the whole period.
  const reportError = useRef(onError);
  reportError.current = onError;

  useEffect(() => {
    let live = true;
    const { fromDay, toDay, fromMs, toMs } = bounds;
    api
      .reportVault(fromDay, toDay, fromMs, toMs)
      .then((v) => live && setVault(v))
      .catch((e) => {
        if (!live) return;
        setVault(EMPTY_PERIOD);
        reportError.current(errText(e));
      });
    api
      .reportAgenda(fromMs, toMs)
      .then((items) => live && setAgenda({ items: items ?? [] }))
      .catch((e) => live && setAgenda({ items: [], error: errText(e) }));
    api
      .forgesActivityBetween(fromMs, toMs)
      .then((o) => live && setForges(o))
      .catch((e) => live && setForges({ items: [], errors: [errText(e)] }));
    return () => {
      live = false;
    };
  }, [bounds]);

  return { bounds, vault, agenda, forges };
}
