import type { AlertCardData } from "./alertGroups";
import { isPhoto } from "../agenda/useGuestPhotos";
import { useRepoAvatars } from "../forge/useRepoAvatars";
import type { Forge } from "../forge/forge";

export type Face = { name: string; login: string; photo: string };

/** GitHub serves the picture of any account by its login; GitLab has no such address. */
export const faceUrl = (forge: Forge, login: string) => (forge === "github" && login ? `https://avatars.githubusercontent.com/${encodeURIComponent(login)}` : "");

/** Who opened the card's PR; in a mention, where the forge did not say, whoever wrote it. Null for alerts about no one. */
export function authorOf(card: AlertCardData): Face | null {
  if (!card.ref) return null;
  const who = card.events.find((e) => e.author)?.author ?? card.events.find((e) => e.sender)?.sender;
  if (!who?.login && !who?.name) return null;
  return { name: who.name || who.login, login: who.login, photo: who.avatar || faceUrl(card.ref.provider, who.login) };
}

/** The same person with a picture the page can draw; without one the initials stay. */
export function usePrAuthor(card: AlertCardData | undefined, wanted: boolean): Face | null {
  const who = wanted && card ? authorOf(card) : null;
  const ready = isPhoto(who?.photo);
  const url = who && !ready ? who.photo : "";
  const photo = useRepoAvatars(card?.ref?.provider ?? "github", url ? [url] : [])(url);
  return who && { ...who, photo: ready ? who.photo : (photo ?? "") };
}
