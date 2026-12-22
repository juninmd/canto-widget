import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import { act } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const calls: { cmd: string; args?: Record<string, unknown> }[] = [];
let dnd = false;
let wifi: string | null = "Rede-Exemplo";
mock.module("@tauri-apps/api/core", () => ({
  invoke: (cmd: string, args?: Record<string, unknown>) => {
    calls.push({ cmd, args });
    if (cmd === "wifi_current") return Promise.resolve(wifi);
    if (cmd === "dnd_get") return Promise.resolve({ active: dnd, untilMs: null });
    if (cmd === "dnd_set") return Promise.resolve((dnd = true) && { active: true, untilMs: null });
    if (cmd === "dnd_clear") return Promise.resolve((dnd = false) || { active: false, untilMs: null });
    return Promise.resolve(null);
  },
}));

const { default: ProfilesSection } = await import("./ProfilesSection");
const { profileStore, newProfile } = await import("./profiles");
const { useWifiProfile } = await import("./useWifiProfile");
const { ToastProvider } = await import("../../lib/toast");

beforeEach(() => {
  calls.length = 0;
  dnd = false;
  wifi = "Rede-Exemplo";
  for (const p of profileStore.list()) profileStore.remove(p.id);
  localStorage.clear();
  document.documentElement.removeAttribute("data-skin");
});
afterEach(() => {
  cleanup();
  for (const p of profileStore.list()) profileStore.remove(p.id);
  localStorage.clear();
  document.documentElement.removeAttribute("data-skin");
});

test("saving the current setup stores it with what is hidden, the skin and the silence, and it can be bound to the network", async () => {
  dnd = true;
  let hidden: string[] = ["steam"];
  render(<ProfilesSection hidden={["steam"] as never} onHidden={(h) => (hidden = h)} onError={() => {}} />);
  fireEvent.change(screen.getByLabelText("Nome do novo perfil"), { target: { value: "Trabalho" } });
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Salvar perfil" }));
  });
  const [p] = profileStore.list();
  expect(p).toMatchObject({ name: "Trabalho", hidden: ["steam"], dnd: true, skin: "padrao" });
  expect(profileStore.active()).toBe(p.id);
  await act(async () => {
    fireEvent.click(await screen.findByRole("button", { name: /usar a rede Rede-Exemplo no perfil Trabalho/ }));
  });
  const wifiInput = screen.getByLabelText("Rede Wi-Fi do perfil Trabalho") as HTMLInputElement;
  expect(wifiInput.value).toBe("Rede-Exemplo");
  fireEvent.blur(wifiInput);
  expect(profileStore.list()[0].wifi).toBe("Rede-Exemplo");
  expect(hidden).toEqual(["steam"]);
});

test("using a profile hides its tabs, applies its skin and flips do-not-disturb only when it differs", async () => {
  const home = newProfile("Casa", { hidden: ["gitlab", "dev"], skin: "aurora", dnd: false });
  const focus = newProfile("Foco", { hidden: ["steam"], skin: "dracula", dnd: true });
  profileStore.add(home);
  profileStore.add(focus);
  let hidden: string[] = [];
  render(<ProfilesSection hidden={[]} onHidden={(h) => (hidden = h)} onError={() => {}} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "usar o perfil Foco" }));
  });
  expect(hidden).toEqual(["steam"]);
  expect(document.documentElement.dataset.skin).toBe("dracula");
  expect(calls.some((c) => c.cmd === "dnd_set")).toBe(true);
  calls.length = 0;
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "usar o perfil Casa" }));
  });
  expect(calls.some((c) => c.cmd === "dnd_clear")).toBe(true);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "usar o perfil Foco" }));
  });
  calls.length = 0;
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "remover o perfil Foco" }));
  });
  expect(profileStore.list().map((p) => p.name)).toEqual(["Casa"]);
});

function Probe({ onHidden }: { onHidden: (h: string[]) => void }) {
  useWifiProfile([], onHidden as never);
  return null;
}

test("joining a bound network switches to its profile once, says why and can be undone", async () => {
  const work = newProfile("Trabalho", { hidden: ["steam"], skin: "dracula", dnd: false }, "Rede-Exemplo");
  profileStore.add(work);
  const shown: string[][] = [];
  render(
    <ToastProvider>
      <Probe onHidden={(h) => shown.push(h)} />
    </ToastProvider>,
  );
  await waitFor(() => expect(profileStore.active()).toBe(work.id));
  expect(shown.at(-1)).toEqual(["steam"]);
  const undo = await screen.findByText("Desfazer");
  expect(screen.getByText("Perfil Trabalho (rede Rede-Exemplo)")).toBeTruthy();
  await act(async () => {
    fireEvent.click(undo);
  });
  expect(profileStore.active()).toBeNull();
  expect(shown.at(-1)).toEqual([]);
  expect(calls.filter((c) => c.cmd === "wifi_current").length).toBe(1);
});

test("with no profile bound to a network, the network is never even looked up", async () => {
  profileStore.add(newProfile("Casa", { hidden: [], skin: "padrao", dnd: false }, ""));
  render(
    <ToastProvider>
      <Probe onHidden={() => {}} />
    </ToastProvider>,
  );
  await act(async () => {});
  expect(calls.some((c) => c.cmd === "wifi_current")).toBe(false);
});

test("the active profile can be used again to undo changes made since", async () => {
  profileStore.add(newProfile("Foco", { hidden: ["steam"], skin: "dracula", dnd: false }));
  let hidden: string[] = [];
  render(<ProfilesSection hidden={[]} onHidden={(h) => (hidden = h)} onError={() => {}} />);
  const use = () => act(async () => void fireEvent.click(screen.getByRole("button", { name: "usar o perfil Foco" })));
  await use();
  hidden = [];
  await use();
  expect(hidden).toEqual(["steam"]);
});
