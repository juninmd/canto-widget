import { GROUPS, sectionsOf, type Group, type GroupId, type PageId, type SectionId } from "./settingsGroups";

/** The tab of Ajustes and the page of that tab. */
export type Place = { group: GroupId; page: PageId };

const KEY = "canto.settingsPlace";

const firstOf = (g: Group): Place => ({ group: g.id, page: g.pages[0].id });

/** "vault/backup" as saved; an unknown tab falls back to the first one, an unknown page to the first of its tab. */
export function parsePlace(raw: string | null, groups: Group[] = GROUPS): Place {
  const [group, page] = (raw ?? "").split("/");
  const g = groups.find((x) => x.id === group);
  if (!g) return firstOf(groups[0]);
  const p = g.pages.find((x) => x.id === page);
  return p ? { group: g.id, page: p.id } : firstOf(g);
}

export function placeOf(section: SectionId): Place | null {
  for (const g of GROUPS) for (const p of g.pages) if (sectionsOf(p).includes(section)) return { group: g.id, page: p.id };
  return null;
}

export function loadPlace(): Place {
  try {
    return parsePlace(localStorage.getItem(KEY));
  } catch {
    return parsePlace(null);
  }
}

export function savePlace({ group, page }: Place): void {
  try {
    localStorage.setItem(KEY, `${group}/${page}`);
  } catch {
    /* private window or blocked storage: Ajustes just opens on the first tab next time */
  }
}
