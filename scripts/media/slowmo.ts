import type { Page } from "@playwright/test";
import type { Reel } from "./out";

const STEP_MS = 40;

/**
 * Plays the page's animations one frame at a time, so a GIF shows every step of a 200 ms movement however long a
 * screenshot takes: each animation is held and pushed by the same step as the page's (fake) clock.
 */
export async function play(page: Page, reel: Reel, ms: number) {
  for (let at = 0; at < ms; at += STEP_MS) {
    await page.clock.runFor(STEP_MS);
    await page.evaluate((step) => {
      const held = ((window as unknown as { __held?: WeakSet<Animation> }).__held ??= new WeakSet());
      for (const anim of document.getAnimations()) {
        if (!held.has(anim)) {
          held.add(anim);
          anim.pause();
          anim.currentTime = 0;
          continue;
        }
        const next = Number(anim.currentTime ?? 0) + step;
        if (next >= Number(anim.effect?.getComputedTiming().endTime ?? 0)) anim.finish();
        else anim.currentTime = next;
      }
    }, STEP_MS);
    await reel.live(page, STEP_MS);
  }
}

/** A drawn pointer: headless Chromium paints none, and a hover makes no sense without it. */
export async function showPointer(page: Page) {
  await page.evaluate(() => {
    const el = document.createElement("div");
    el.id = "media-pointer";
    el.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24"><path d="M5 2v17l4.5-4 3 6.5 3-1.4-3-6.3H19z" fill="#fff" stroke="#111" stroke-width="1.5"/></svg>';
    el.style.cssText = "position:fixed;left:0;top:0;z-index:9999;pointer-events:none;translate:210px 300px";
    document.body.append(el);
    document.addEventListener("mousemove", (e) => (el.style.translate = `${e.clientX - 4}px ${e.clientY - 2}px`), true);
  });
}
