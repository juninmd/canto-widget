import { useEffect, useState } from "react";
import type { ForgeItem, PrDetail, PrMeta } from "../../lib/api";
import { prBackend, type PrBackend } from "../forge/prApi";
import type { AlertCardData } from "./alertGroups";

/** The forge backend of a card's PR; null for alerts that are not a PR or MR. */
export function backendOf(card: AlertCardData): PrBackend | null {
  const { ref, head } = card;
  if (!ref) return null;
  return prBackend(ref.provider, { repo: ref.repo, number: ref.number, url: head.link } as ForgeItem);
}

export type PrInfo = { meta: PrMeta | null; detail: PrDetail | null; loading: boolean };

const cache = new Map<string, { at: number; meta: PrMeta | null; detail: PrDetail | null }>();
const TTL = 60_000;

/** The PR's own description and pipeline, fetched once per PR and kept a minute; a failure just leaves the alert's own text. */
export function usePrInfo(card: AlertCardData | null): PrInfo {
  const key = card?.ref?.key ?? "";
  const [info, setInfo] = useState<PrInfo>(() => ({ meta: cache.get(key)?.meta ?? null, detail: cache.get(key)?.detail ?? null, loading: !!key && !cache.has(key) }));

  useEffect(() => {
    if (!card || !key) return setInfo({ meta: null, detail: null, loading: false });
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < TTL) return setInfo({ meta: hit.meta, detail: hit.detail, loading: false });
    setInfo({ meta: hit?.meta ?? null, detail: hit?.detail ?? null, loading: true });
    const back = backendOf(card);
    if (!back) return;
    let live = true;
    void Promise.all([back.meta().catch(() => null), back.detail().catch(() => null)]).then(([meta, detail]) => {
      cache.set(key, { at: Date.now(), meta, detail });
      if (live) setInfo({ meta, detail, loading: false });
    });
    return () => {
      live = false;
    };
    // The card object changes on every refresh; the PR it points at is what decides a fetch.
  }, [key]);

  return info;
}

export const dropPrInfo = (key: string) => void cache.delete(key);
