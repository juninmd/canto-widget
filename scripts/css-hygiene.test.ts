import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const srcRoot = join(root, "src");
const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const sourceFiles = walk(srcRoot).filter((f) => /\.(tsx?|css)$/.test(f));
const codeFiles = sourceFiles.filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));
const nonTestSources = sourceFiles.filter((f) => !/\.test\.tsx?$/.test(f));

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
  expect(weather).not.toContain(".wx-glass");
  expect(weather).not.toContain(".wx-rise");
  expect(surface).not.toContain(".wx-glass");
});

test("shared surface primitives live in surface.css and the weather feature owns no shared utilities", () => {
  const surface = readFileSync(join(root, "src/surface.css"), "utf8");
  for (const token of [".canto-card", ".canto-segmented", ".canto-rail"]) expect(surface).toContain(token);
});

// The rem type scale replaces hardcoded pixel sizes so compact/comfortable density scales text consistently.
test("type sizes use the rem scale instead of hardcoded text-[Npx] utilities", () => {
  const hits: string[] = [];
  for (const file of codeFiles) {
    const text = readFileSync(file, "utf8");
    for (const match of text.matchAll(/\btext-\[\d+(?:\.\d+)?px\]/g)) {
      const line = text.slice(0, match.index).split("\n").length;
      hits.push(`${relative(root, file)}:${line} ${match[0]}`);
    }
  }
  expect(hits).toEqual([]);
});

// Raw Tailwind palette classes bypass the 7-skin tokens; new colors must be semantic tokens or documented exceptions.
const PALETTE_EXCEPTIONS = new Set<string>([
  // Flags and weather illustrations use raw SVG colors; they never use Tailwind palette utility classes.
]);

test("features and shell use theme tokens instead of raw Tailwind palette colors", () => {
  const rawPalette =
    /(?:^|[\s"'`])(?:[a-z-]+:)*(?:bg|text|border|from|via|to|ring|fill|stroke|divide|outline|accent)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|white|black)(?:-\d{1,3})?(?:\/\d+)?(?=$|[\s"'`])/gm;
  const rawHex = /(?:^|[\s"'`])(?:[a-z-]+:)*(?:bg|text|border|from|via|to|ring|fill|stroke)-(?:\[#[0-9a-fA-F]{3,8}\])/gm;
  const hits: string[] = [];
  for (const file of nonTestSources) {
    if (!/\.tsx?$/.test(file)) continue;
    if (PALETTE_EXCEPTIONS.has(relative(root, file))) continue;
    const text = readFileSync(file, "utf8");
    for (const match of [...text.matchAll(rawPalette), ...text.matchAll(rawHex)]) {
      const line = text.slice(0, match.index).split("\n").length;
      hits.push(`${relative(root, file)}:${line} ${match[0].trim()}`);
    }
  }
  expect(hits).toEqual([]);
});

test("popover and rail chrome uses the flat shadow token instead of shadow-2xl/shadow-lg", () => {
  const chrome = [
    "src/shell/ModeSwitcher.tsx",
    "src/shell/TabMore.tsx",
    "src/shell/TabDock.tsx",
    "src/shell/TabRail.tsx",
    "src/features/strip/StripDetails.tsx",
    "src/features/forge/PrTabs.tsx",
  ];
  const hits = chrome.flatMap((file) => {
    const text = readFileSync(join(root, file), "utf8");
    return /\bshadow-(?:2xl|lg)\b/.test(text) ? [file] : [];
  });
  expect(hits).toEqual([]);
});

// A feature's stylesheet classes belong to that feature; other features (and shared CSS) must use shared primitives.
test("feature CSS classes are never referenced by another feature", () => {
  const featureCss = sourceFiles.filter((f) => /\/src\/features\/[^/]+\/[^/]+\.css$/.test(f));
  const leaks: string[] = [];
  for (const cssFile of featureCss) {
    const owner = cssFile.split("/src/features/")[1].split("/")[0];
    const css = readFileSync(cssFile, "utf8");
    // Tailwind state classes (`.group:hover`) appear inside feature CSS but are shared utilities, not owned classes.
    const GENERIC = new Set(["group", "peer", "dark", "prose"]);
    const classes = new Set([...css.matchAll(/\.([a-zA-Z_][\w-]*)/g)].map((m) => m[1]).filter((c) => !GENERIC.has(c)));
    for (const cls of classes) {
      const pattern = new RegExp(`(?<![\\w-])${cls}(?![\\w-])`);
      for (const file of nonTestSources) {
        if (file === cssFile || file.includes(`/src/features/${owner}/`)) continue;
        if (pattern.test(readFileSync(file, "utf8"))) leaks.push(`${cls} (${owner}) -> ${relative(root, file)}`);
      }
    }
  }
  expect(leaks).toEqual([]);
});
