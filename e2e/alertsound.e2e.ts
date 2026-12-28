import { expect, test, type Page } from "@playwright/test";
import { goSettings, goTab, mockTauri } from "./mock";
import { KINDS } from "./alertfixtures";

/** Every note that starts, by pitch: the real player over the real Web Audio, only listened to. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    const heard: number[] = [];
    Object.assign(window, { heard });
    AudioContext.prototype.resume = () => Promise.resolve();
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (this: OscillatorNode, when?: number) {
      heard.push(Math.round(this.frequency.value));
      start.call(this, when);
    };
    const at = AudioParam.prototype.setValueAtTime;
    // The pitch is scheduled, so `value` still holds the default when the note starts.
    AudioParam.prototype.setValueAtTime = function (this: AudioParam, value: number, when: number) {
      if (value >= 100) this.value = value;
      return at.call(this, value, when);
    };
  });
}
const heard = (page: Page) => page.evaluate(() => (window as unknown as { heard: number[] }).heard);

async function ring(page: Page, alerts: unknown[], sound?: object) {
  await listen(page);
  if (sound) await page.addInitScript((v) => localStorage.setItem("canto.alerts.sound", JSON.stringify(v)), sound);
  await mockTauri(page, { fixed: { alert_payload: alerts, "plugin:window|is_visible": true } });
  await page.goto("/?alert");
  await expect(page.locator("[data-alert-id]").first()).toBeVisible();
}

test("with nothing chosen an alert still rings the three beeps", async ({ page }) => {
  await ring(page, [KINDS.task]);
  await expect.poll(() => heard(page)).toEqual([784, 784, 1046]);
});

test("a meeting rings its own sound, once, and a new choice doesn't ring it again", async ({ page }) => {
  await ring(page, [KINDS.meeting, KINDS.task], { all: "beep", meeting: "drop" });
  await expect.poll(() => heard(page)).toEqual([440, 587]);
  await page.evaluate(() => {
    localStorage.setItem("canto.alerts.sound", JSON.stringify({ all: "bell" }));
    window.dispatchEvent(new Event("storage"));
  });
  await page.waitForTimeout(300);
  expect(await heard(page)).toEqual([440, 587]);
});

test("Settings plays the sound just chosen and keeps it", async ({ page }) => {
  await listen(page);
  await mockTauri(page, { fixed: { alert_sound_list: [{ id: "a1", name: "Sino da varanda" }] } });
  await page.goto("/");
  await goTab(page, "Ajustes");
  await goSettings(page, "Avisos", "Pop-up");
  await page.getByLabel("Lembretes de tarefas", { exact: true }).selectOption({ label: "Gota" });
  await expect.poll(() => heard(page)).toEqual([440, 587]);
  await expect(page.getByRole("button", { name: "Remover Sino da varanda" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("canto.alerts.sound")!).task)).toBe("drop");
});
