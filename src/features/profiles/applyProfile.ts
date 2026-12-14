import { api } from "../../lib/api";
import { applySkin, loadSkin } from "../../lib/theme";
import type { Tab } from "../../shell/TabBar";
import { newProfile, profileStore, type Profile } from "./profiles";

type Setup = Pick<Profile, "hidden" | "skin" | "dnd">;

/** What is on right now, as a profile would hold it; the do-not-disturb state is read from Rust. */
export async function currentSetup(hidden: Tab[]): Promise<Setup> {
  const dnd = await api.dndGet().then((s) => s.active).catch(() => false);
  return { hidden, skin: loadSkin(), dnd };
}

/** Puts a setup in effect. Do-not-disturb only changes when it differs, so an unchanged state is never rewritten. */
export async function applySetup(setup: Setup, setHidden: (next: Tab[]) => void): Promise<void> {
  setHidden(setup.hidden);
  applySkin(setup.skin);
  const now = await api.dndGet().then((s) => s.active).catch(() => null);
  if (now === null || now === setup.dnd) return;
  await (setup.dnd ? api.dndSet(null) : api.dndClear()).catch(() => {});
}

export async function applyProfile(p: Profile, setHidden: (next: Tab[]) => void): Promise<void> {
  profileStore.setActive(p.id);
  await applySetup(p, setHidden);
}

export async function saveCurrentAs(name: string, hidden: Tab[], wifi: string): Promise<boolean> {
  const p = newProfile(name, await currentSetup(hidden), wifi);
  if (!profileStore.add(p)) return false;
  profileStore.setActive(p.id);
  return true;
}
