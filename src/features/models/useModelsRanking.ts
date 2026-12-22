import { useMemo, useRef, useState } from "react";
import type { ModelRow } from "../../lib/api";
import { useFlip } from "../../lib/useFlip";
import { useViewPref } from "../../lib/useViewPref";
import { fold, foldIncludes } from "../../lib/fold";
import { availableFilters, filterModels, groupModels, sortModels, type ModelFilter, type ModelSort } from "./models";

export const VIEWS = ["list", "table"] as const;
export type ModelsLayout = (typeof VIEWS)[number];

const GROUP_KEY = "canto.models.group";
const loadGroup = () => {
  try {
    return localStorage.getItem(GROUP_KEY) === "1";
  } catch {
    return false;
  }
};

/** Ranking filters, sort, layout and the open sheet, kept across the Ranking/Comparar switch. */
export function useModelsRanking(all: readonly ModelRow[] | undefined) {
  const [sort, setSort] = useState<ModelSort>("intelligence");
  const [filters, setFilters] = useState<ModelFilter[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [layout, setLayout] = useViewPref("models", VIEWS);
  const [grouped, setGroupedState] = useState(loadGroup);
  const list = useRef<HTMLOListElement>(null);

  // Toggling a sheet re-renders the tab; the ranking only changes with its inputs.
  const offered = useMemo(() => (all ? availableFilters(all) : []), [all]);
  const ranked = useMemo(
    () => (all ? sortModels(filterModels(all, filters.filter((f) => offered.includes(f))), sort) : []),
    [all, filters, offered, sort],
  );
  const needle = fold(query.trim());
  const rows = useMemo(
    () => (needle ? ranked.filter((m) => foldIncludes(m.name, needle) || foldIncludes(m.creator, needle)) : ranked),
    [ranked, needle],
  );
  const max = useMemo(() => Math.max(0, ...(all ?? []).map((m) => m.score)), [all]);
  const groups = useMemo(() => (grouped ? groupModels(rows) : []), [grouped, rows]);
  // Re-sorting glides each model to its new rank instead of reshuffling the list in one frame.
  useFlip(list, `${sort}|${filters.join()}|${all?.length ?? 0}`);

  const setGrouped = (on: boolean) => {
    setGroupedState(on);
    try {
      localStorage.setItem(GROUP_KEY, on ? "1" : "0");
    } catch {
      // A full or blocked storage only loses the preference.
    }
  };

  const toggleFilter = (f: ModelFilter) => setFilters((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]));
  const clearFilters = () => {
    setQuery("");
    setFilters([]);
  };

  return {
    sort,
    setSort,
    filters,
    offered,
    ranked,
    rows,
    query,
    setQuery,
    needle,
    layout,
    setLayout,
    grouped,
    setGrouped,
    groups,
    max,
    open,
    setOpen,
    list,
    toggleFilter,
    clearFilters,
  };
}
