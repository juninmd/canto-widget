import { useState } from "react";
import { api, type StripTrack } from "../../lib/api";
import { t } from "../../i18n";
import { shortTitle } from "./stripModel";

const BUTTON = "canto-hit grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted hover:bg-fg/10 hover:text-fg disabled:opacity-40";
const PATHS = { pause: "M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z", play: "M4.5 2.3v11.4L13 8z", next: "M3 2.8v10.4L10 8zM10.8 2.8H13v10.4h-2.2z" };

const Icon = ({ name }: { name: keyof typeof PATHS }) => (
  <svg aria-hidden viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
    <path d={PATHS[name]} />
  </svg>
);

/** On the pill the texts are cut to keep it short; `wide` fills the row of the day summary instead. */
export function MusicTitle({ track, privacy, wide = false }: { track: StripTrack; privacy: boolean; wide?: boolean }) {
  const hidden = privacy ? "blur-sm select-none" : "";
  return (
    <>
      <span aria-hidden className={`${wide ? "grid w-9 place-items-center" : ""} shrink-0 ${track.playing ? "text-accent" : "text-faint"}`}>♪</span>
      <span className={`${wide ? "min-w-0 truncate" : "font-semibold"} text-fg ${hidden}`}>{wide ? track.title : shortTitle(track.title, 30)}</span>
      {(wide || track.artist) && <span className={`${wide ? "min-w-0 flex-1 truncate text-[11px]" : ""} text-muted ${hidden}`}>{wide ? track.artist : shortTitle(track.artist, 20)}</span>}
    </>
  );
}

export function MusicControls({ track, className = "" }: { track: StripTrack; className?: string }) {
  const [busy, setBusy] = useState(false);
  const act = (what: "toggle" | "next") => {
    setBusy(true);
    // Refused (the player just closed): the next reading takes the track off the pill.
    void api.stripMusic(what).catch(() => {}).finally(() => setBusy(false));
  };
  return (
    <span className={`flex shrink-0 items-center ${className}`}>
      <button type="button" data-nav disabled={busy} onClick={() => act("toggle")} aria-label={t(track.playing ? "strip.musicPause" : "strip.musicPlay")} title={t(track.playing ? "strip.musicPause" : "strip.musicPlay")} className={BUTTON}>
        <Icon name={track.playing ? "pause" : "play"} />
      </button>
      {track.next && (
        <button type="button" data-nav disabled={busy} onClick={() => act("next")} aria-label={t("strip.musicNext")} title={t("strip.musicNext")} className={BUTTON}>
          <Icon name="next" />
        </button>
      )}
    </span>
  );
}
