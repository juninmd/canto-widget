import { useId } from "react";
import type { OwnSound } from "../../lib/api";
import { PlayIcon, TrashIcon } from "../../components/Icons";
import { SettingsSection } from "../settings/SettingsSection";
import { Row, RowGroup, SliderRow } from "../settings/controls";
import { t } from "../../i18n";
import { playSound } from "./soundPlayer";
import { forget, loadSound, saveSound, SOFT_SOUNDS, SOUND_SLOTS, useAlertSound, VOLUME, type AlertSound, type Sound, type SoundSlot } from "./soundPrefs";
import { useOwnSounds } from "./useOwnSounds";

const ICON_BTN = "canto-hit grid size-7 shrink-0 place-items-center rounded-lg border border-edge bg-panel/60 text-muted transition-colors hover:border-line hover:bg-hover hover:text-fg disabled:opacity-40";
const PICK = "pick";

type SlotProps = { slot: SoundSlot; prefs: AlertSound; own: OwnSound[]; busy: boolean; onPick: (value: string) => void };

function SlotRow({ slot, prefs, own, busy, onPick }: SlotProps) {
  const id = useId();
  const label = t(`settings.alertSound.slot.${slot}`);
  const heard = prefs[slot] === "same" ? prefs.all : (prefs[slot] as Sound);
  return (
    <Row label={label} hint={slot === "severe" ? t("settings.alertSound.slot.severe.hint") : undefined} htmlFor={id}>
      <select id={id} value={prefs[slot]} disabled={busy} onChange={(e) => onPick(e.target.value)} className="canto-select max-w-44">
        {slot !== "all" && <option value="same">{t("settings.alertSound.same")}</option>}
        <option value="none">{t("settings.alertSound.none")}</option>
        <option value="beep">{t("settings.alertSound.beep")}</option>
        <optgroup label={t("settings.alertSound.soft")}>
          {SOFT_SOUNDS.map((s) => (
            <option key={s} value={s}>
              {t(`settings.alertSound.${s}`)}
            </option>
          ))}
        </optgroup>
        <optgroup label={t("settings.alertSound.own")}>
          {own.map((s) => (
            <option key={s.id} value={`own:${s.id}`}>
              {s.name}
            </option>
          ))}
          <option value={PICK}>{t("settings.alertSound.pick")}</option>
        </optgroup>
      </select>
      <button type="button" className={ICON_BTN} disabled={heard === "none"} aria-label={t("settings.alertSound.listen", { name: label })} onClick={() => void playSound(heard, prefs.volume)}>
        <PlayIcon />
      </button>
    </Row>
  );
}

/** What each kind of alert plays, how loud, and the files the person added. */
export default function AlertSoundSection() {
  const prefs = useAlertSound();
  const { sounds, error, busy, add, remove } = useOwnSounds();

  async function pick(slot: SoundSlot, value: string) {
    let next = value;
    if (value === PICK) {
      const added = await add();
      if (!added) return;
      next = `own:${added.id}`;
    }
    // Read again: the file dialog may have stayed open while something else changed.
    const now = { ...loadSound(), [slot]: next } as AlertSound;
    saveSound(now);
    void playSound(next === "same" ? now.all : (next as Sound), now.volume);
  }

  return (
    <SettingsSection id="alert-sound-title" title={t("settings.alertSound.title")} error={error}>
      <p className="text-[11px] leading-snug text-faint">{t("settings.alertSound.hint")}</p>
      <RowGroup>
        {SOUND_SLOTS.map((slot) => (
          <SlotRow key={slot} slot={slot} prefs={prefs} own={sounds} busy={busy} onPick={(value) => void pick(slot, value)} />
        ))}
        <SliderRow label={t("settings.alertSound.volume")} value={prefs.volume} {...VOLUME} unit="%" onChange={(volume) => saveSound({ ...prefs, volume })} />
      </RowGroup>
      {sounds.length > 0 && (
        <RowGroup>
          {sounds.map((s) => (
            <Row key={s.id} label={s.name}>
              <button type="button" className={ICON_BTN} aria-label={t("settings.alertSound.listen", { name: s.name })} onClick={() => void playSound(`own:${s.id}`, prefs.volume)}>
                <PlayIcon />
              </button>
              <button
                type="button"
                className={ICON_BTN}
                aria-label={t("settings.alertSound.remove", { name: s.name })}
                onClick={() => void remove(s.id).then((gone) => gone && saveSound(forget(loadSound(), s.id)))}
              >
                <TrashIcon />
              </button>
            </Row>
          ))}
        </RowGroup>
      )}
      <p className="text-[11px] leading-snug text-faint">{t("settings.alertSound.ownHint")}</p>
    </SettingsSection>
  );
}
