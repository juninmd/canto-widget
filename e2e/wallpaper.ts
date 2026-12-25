import type { Page } from "@playwright/test";

/** Sky (top to bottom), then the hills from the far one to the near one. */
export const WALLPAPERS = {
  dunes: ["#2b1c52", "#c9577a", "#f0a35e", "#8d3b5e", "#5d2a55", "#33193f"],
  sea: ["#7cc4ea", "#cfeaf5", "#eef7f4", "#4aa3c7", "#1f7ba6", "#0f5584"],
  forest: ["#a9c7b4", "#dfe9d8", "#f3efd9", "#5f9377", "#2f6a52", "#143c31"],
} as const;
export type WallpaperName = keyof typeof WALLPAPERS;

/** Answers what Glass asks the shell: a drawn 1600x1000 picture and a window 100 px from the monitor's corner. */
export async function mockWallpaper(page: Page, name: WallpaperName) {
  await page.addInitScript(
    ([stamp, colors]) => {
      const shell = (window as unknown as { __TAURI_INTERNALS__: { invoke: (cmd: string, args?: unknown) => Promise<unknown> } }).__TAURI_INTERNALS__;
      const { invoke } = shell;
      const read = async () => {
        const canvas = Object.assign(document.createElement("canvas"), { width: 1600, height: 1000 });
        const ctx = canvas.getContext("2d")!;
        const sky = ctx.createLinearGradient(0, 0, 0, 700);
        colors.slice(0, 3).forEach((c, i) => sky.addColorStop(i / 2, c));
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, 1600, 1000);
        colors.slice(3).forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.moveTo(0, 1000);
          for (let x = 0; x <= 1600; x += 20) ctx.lineTo(x, 520 + i * 150 + Math.sin((x / 1600) * (5 + i * 2) + i * 2) * 70);
          ctx.lineTo(1600, 1000);
          ctx.fill();
        });
        const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done));
        return blob!.arrayBuffer();
      };
      const monitor = { name: "e2e", size: { width: 1600, height: 1000 }, position: { x: 0, y: 0 }, workArea: { size: { width: 1600, height: 1000 }, position: { x: 0, y: 0 } }, scaleFactor: 1 };
      shell.invoke = (cmd, args) => {
        if (cmd === "wallpaper_stamp") return Promise.resolve(stamp);
        if (cmd === "wallpaper_read") return read();
        if (cmd === "plugin:window|inner_position") return Promise.resolve({ x: 100, y: 100 });
        if (cmd === "plugin:window|current_monitor") return Promise.resolve(monitor);
        return invoke(cmd, args);
      };
    },
    [name, WALLPAPERS[name]] as const,
  );
}
