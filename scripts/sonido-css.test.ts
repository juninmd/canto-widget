import { expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;

const sources = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sources(path);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) ? [path] : [];
  });

// The stylesheet carries only the components Canto renders, so a new import without its CSS would render unstyled.
test("every sonido component the app imports has its stylesheet in src/sonido.css", () => {
  const css = readFileSync(join(root, "src/sonido.css"), "utf8");
  const imported = new Set<string>();
  for (const file of sources(join(root, "src"))) {
    for (const m of readFileSync(file, "utf8").matchAll(/import\s*\{([^}]*)\}\s*from\s*"@juninmd\/sonido"/g)) {
      for (const name of m[1].split(",")) {
        const base = name.trim().split(/\s+as\s+/)[0];
        if (base) imported.add(base);
      }
    }
  }
  expect(imported.size).toBeGreaterThan(0);
  for (const name of imported) {
    // Components without a stylesheet of their own (CountUp) need nothing.
    if (!existsSync(join(root, `node_modules/@juninmd/sonido/dist/css/${name}.css`))) continue;
    expect(css, name).toContain(`@juninmd/sonido/css/${name}.css`);
  }
});
