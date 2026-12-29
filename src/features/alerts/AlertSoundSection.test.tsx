import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

type Own = { id: string; name: string };
let own: Own[] = [];
let picked: Own | null = null;
let seconds = 2;
let decodes = true;
let removed: string[] = [];
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: { id: string }) => {
    if (cmd === "alert_sound_list") return Promise.resolve(own);
    if (cmd === "alert_sound_add") return Promise.resolve(picked);
    if (cmd === "alert_sound_read") return Promise.resolve(new ArrayBuffer(8));
    if (cmd !== "alert_sound_remove") return Promise.resolve(null);
    removed.push(args!.id);
    own = own.filter((s) => s.id !== args!.id);
    return Promise.resolve(own);
  },
}));
mock.module("@tauri-apps/api/event", () => ({ listen: () => Promise.resolve(() => {}), emit: () => Promise.resolve() }));

/** What reached the speakers: a note's pitch, or "file", with the loudness of the whole sound. */
let heard: (number | "file")[] = [];
let volumes: number[] = [];
let open = 0;
const param = () => ({ value: 1, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {} });
class FakeAudio {
  state = "running";
  currentTime = 0;
  destination = "speakers";
  constructor() {
    open += 1;
  }
  resume = () => Promise.resolve();
  close = () => {
    this.state = "closed";
    open -= 1;
    return Promise.resolve();
  };
  createGain() {
    const gain = param();
    return { gain, connect: (to: unknown) => (to === this.destination && volumes.push(gain.value), to) };
  }
  createOscillator() {
    const frequency = { ...param(), setValueAtTime: (hz: number) => heard.push(hz) };
    return { frequency, connect: (to: unknown) => to, start: () => {}, stop: () => {} };
  }
  createBufferSource = () => ({ buffer: null, connect: (to: unknown) => to, start: () => heard.push("file"), stop: () => {} });
  decodeAudioData = () => (decodes ? Promise.resolve({ duration: seconds }) : Promise.reject(new Error("no codec")));
}

const { default: AlertSoundSection } = await import("./AlertSoundSection");
const { loadSound, saveSound, DEFAULT_SOUND } = await import("./soundPrefs");
const { playSound } = await import("./soundPlayer");

const select = (label: string) => screen.getByLabelText(label) as HTMLSelectElement;
const choose = (label: string, value: string) => act(async () => void fireEvent.change(select(label), { target: { value } }));
const press = (name: string) => act(async () => void fireEvent.click(screen.getByLabelText(name)));
const show = () => act(async () => void render(<AlertSoundSection />));
const before = window.AudioContext;

beforeEach(() => {
  localStorage.clear();
  window.AudioContext = FakeAudio as unknown as typeof AudioContext;
  [own, picked, seconds, decodes, removed, heard, volumes, open] = [[], null, 2, true, [], [], [], 0];
});
afterEach(async () => {
  cleanup();
  await playSound("none", 100);
  window.AudioContext = before;
  localStorage.clear();
});

test("choosing a sound keeps it for that kind of alert and plays it at once", async () => {
  await show();
  expect(select("Todos os avisos").value).toBe("beep");
  await choose("Reuniões e convites", "marimba");
  expect(loadSound()).toEqual({ ...DEFAULT_SOUND, meeting: "marimba" });
  expect(heard[0]).toBe(523.3);
});

test("listening follows 'same as the others' and the volume, one sound at a time", async () => {
  saveSound({ ...DEFAULT_SOUND, all: "bell", volume: 50 });
  await show();
  await press("Ouvir: Lembretes de tarefas");
  await press("Ouvir: Todos os avisos");
  expect(heard.filter((hz) => hz === 659.3)).toHaveLength(2);
  expect(volumes).toEqual([0.25, 0.25]);
  expect(open).toBe(1);
});

test("silence plays nothing and leaves nothing to listen to", async () => {
  await show();
  await choose("Todos os avisos", "none");
  expect(heard).toEqual([]);
  expect((screen.getByLabelText("Ouvir: Falhas graves") as HTMLButtonElement).disabled).toBe(true);
});

test("a file of one's own goes to the slot that asked for it, and removing it gives the slot back", async () => {
  picked = { id: "a1", name: "Sino da vó" };
  await show();
  await choose("Falhas graves", "pick");
  expect(loadSound().severe).toBe("own:a1");
  expect(heard).toEqual(["file"]);
  expect(select("Falhas graves").selectedOptions[0].textContent).toBe("Sino da vó");
  await press("Remover Sino da vó");
  expect(removed).toEqual(["a1"]);
  expect(loadSound()).toEqual(DEFAULT_SOUND);
});

test("giving up on the file dialog changes nothing", async () => {
  await show();
  await choose("Todos os avisos", "pick");
  expect(loadSound()).toEqual(DEFAULT_SOUND);
  expect(select("Todos os avisos").value).toBe("beep");
  expect(heard).toEqual([]);
});

test("a file this system can't play, or a whole song, is refused with the reason and not kept", async () => {
  picked = { id: "a1", name: "x" };
  await show();
  decodes = false;
  await choose("Todos os avisos", "pick");
  expect(screen.getByRole("alert").textContent).toContain("não conseguiu tocar");
  decodes = true;
  seconds = 61;
  await choose("Todos os avisos", "pick");
  expect(screen.getByRole("alert").textContent).toContain("passa de 1 minuto");
  expect(removed).toEqual(["a1", "a1"]);
  expect(loadSound()).toEqual(DEFAULT_SOUND);
});

test("an alert whose file is gone still rings, with the beep", async () => {
  decodes = false;
  await playSound("own:gone", 100);
  expect(heard).toEqual([784, 784, 1046]);
});
