import { api, errText, type Note } from "../../lib/api";
import { t } from "../../i18n";
import { copyTitle } from "./copyTitle";

type Announce = (message: string) => void;

/** Card-level actions that touch one note; none of them mutates the original card. */
export function useNoteActions(reload: () => Promise<void>, announce: Announce, onError: (m: string) => void, privacy = false) {
  const say: Announce = privacy ? () => {} : announce;
  async function pin(n: Note) {
    try {
      const pinned = await api.notePin(n.id);
      await reload();
      // Without an announcement the note "jumps" to the top or vanishes with no explanation.
      say(pinned ? t("notes.pinnedAnnouncement", { title: n.title }) : t("notes.unpinnedAnnouncement", { title: n.title }));
    } catch (e) {
      onError(errText(e));
    }
  }

  async function exportMd(n: Note) {
    try {
      const where = await api.noteExportMd(n.id);
      if (where) say(t("notes.exportedAnnouncement", { title: n.title, where }));
    } catch (e) {
      onError(errText(e));
    }
  }

  async function duplicate(n: Note) {
    try {
      const copy = await api.noteSave({
        title: copyTitle(n.title, t("notes.copySuffix")),
        body: n.body,
        tags: n.tags,
        link: n.link ?? null,
      });
      await reload();
      say(t("notes.duplicatedAnnouncement", { title: copy.title }));
    } catch (e) {
      onError(errText(e));
    }
  }

  return { pin, exportMd, duplicate };
}
