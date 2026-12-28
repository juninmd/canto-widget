import { api } from "../../lib/api";
import type { BuiltIn, Sound } from "./soundPrefs";
import { synth } from "./soundSynth";

const OWN_SECONDS = 10;
const OWN_FADE = 0.6;
const OWN_PEAK = 0.6;
const LONGEST_FILE = 60;

type WithPrefix = typeof window & { webkitAudioContext?: typeof AudioContext };
const audio = () => {
  const Ctx = window.AudioContext ?? (window as WithPrefix).webkitAudioContext;
  return Ctx ? new Ctx() : null;
};

/** Hearing is not linear: squared, half of the slider sounds like about half as loud. */
const level = (volume: number) => (volume / 100) ** 2;

async function playFile(ctx: AudioContext, out: AudioNode, id: string): Promise<number> {
  const buffer = await ctx.decodeAudioData(await api.alertSoundRead(id));
  const start = ctx.currentTime;
  const end = start + Math.min(buffer.duration, OWN_SECONDS);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  gain.gain.setValueAtTime(OWN_PEAK, start);
  if (buffer.duration > OWN_SECONDS) {
    gain.gain.setValueAtTime(OWN_PEAK, end - OWN_FADE);
    gain.gain.linearRampToValueAtTime(0, end);
  }
  source.connect(gain).connect(out);
  source.start(start);
  source.stop(end);
  return end;
}

let playing: AudioContext | null = null;

function close(ctx: AudioContext) {
  if (playing === ctx) playing = null;
  if (ctx.state !== "closed") void ctx.close().catch(() => {});
}

/** One sound at a time: a new one cuts the last. A file that is gone or won't decode rings the beep, never silence. */
export async function playSound(sound: Sound, volume: number): Promise<void> {
  if (playing) close(playing);
  if (sound === "none") return;
  const ctx = audio();
  if (!ctx) return;
  playing = ctx;
  try {
    await ctx.resume();
  } catch {
    /* some environments block audio without a gesture; the visual pop-up already covers the alert */
  }
  const out = ctx.createGain();
  out.gain.value = level(volume);
  out.connect(ctx.destination);
  let end: number;
  if (sound.startsWith("own:")) {
    end = await playFile(ctx, out, sound.slice(4)).catch(() => (playing === ctx ? synth(ctx, out, "beep") : 0));
  } else {
    end = synth(ctx, out, sound as BuiltIn);
  }
  setTimeout(() => close(ctx), Math.max(0, end - ctx.currentTime) * 1000 + 300);
}

/** Rust only knows the file looks like audio; whether this system decodes it, only the webview can tell. */
export async function checkFile(id: string): Promise<"ok" | "unplayable" | "tooLong"> {
  const ctx = audio();
  if (!ctx) return "unplayable";
  try {
    const { duration } = await ctx.decodeAudioData(await api.alertSoundRead(id));
    return duration > LONGEST_FILE ? "tooLong" : "ok";
  } catch {
    return "unplayable";
  } finally {
    void ctx.close().catch(() => {});
  }
}
