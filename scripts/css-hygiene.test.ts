import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;

// Window chrome effects (translucency, ambient gradients) must stay on the root shell so popovers and sticky headers remain legible.
test("skins.css scopes window chrome effects to [data-window-shell] instead of global .bg-panel", () => {
  const css = readFileSync(join(root, "src/skins.css"), "utf8");
  expect(css).not.toMatch(/\.bg-panel/);
  expect(css).toContain("[data-window-shell]");
});

// Dead CSS removed during theme polish should not creep back in.
test("removed dead CSS selectors stay removed", () => {
  const motion = readFileSync(join(root, "src/motion.css"), "utf8");
  const weather = readFileSync(join(root, "src/features/weather/weather.css"), "utf8");
  const surface = readFileSync(join(root, "src/surface.css"), "utf8");
  expect(motion).not.toContain(".canto-shimmer");
  expect(motion).not.toContain(".canto-halo");
  expect(weather).not.toContain(".wx-range");
  expect(surface).not.toContain(".wx-glass");
});
