import { useEffect, useState } from "react";
import { api, errText, type OwnSound } from "../../lib/api";
import { t } from "../../i18n";
import { checkFile } from "./soundPlayer";

/** The files the person added; `add` answers with the new one, or null when nothing was added (`error` says why). */
export function useOwnSounds() {
  const [sounds, setSounds] = useState<OwnSound[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api.alertSoundList().then((list) => setSounds(list ?? []), (e) => setError(errText(e)));
  }, []);

  async function add(): Promise<OwnSound | null> {
    setError("");
    setBusy(true);
    try {
      const sound = await api.alertSoundAdd();
      if (!sound) return null;
      const verdict = await checkFile(sound.id);
      if (verdict !== "ok") {
        await api.alertSoundRemove(sound.id);
        setError(t(`settings.alertSound.${verdict}`));
        return null;
      }
      setSounds((list) => [...list, sound]);
      return sound;
    } catch (e) {
      setError(errText(e));
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string): Promise<boolean> {
    setError("");
    try {
      setSounds(await api.alertSoundRemove(id));
      return true;
    } catch (e) {
      setError(errText(e));
      return false;
    }
  }

  return { sounds, error, busy, add, remove };
}
