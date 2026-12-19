import { useEffect, useState } from "react";
import { applySkin, loadSkin, SKINS, subscribeSkin, type SkinId } from "../../lib/theme";
import { t } from "../../i18n";
import { SettingsSection } from "./SettingsSection";

const SWATCH_BG: Record<SkinId, { bg: string; bar: string; dot?: string }> = {
  padrao: { bg: "#101725", bar: "#1e293d" },
  "hueco-mundo": { bg: "#0e0e12", bar: "#24242b" },
  dracula: { bg: "#282a36", bar: "#3d4054" },
  glass: { bg: "linear-gradient(135deg, #111829, #1d2b48)", bar: "#273452" },
  aurora: { bg: "linear-gradient(135deg, #1a1038, #130f2e)", bar: "#2d265e" },
  claro: { bg: "#ffffff", bar: "#d8dee8", dot: "#15803d" },
  grafite: { bg: "#121215", bar: "#26262c", dot: "#4ade80" },
  sistema: { bg: "linear-gradient(135deg, #ffffff 50%, #101725 50%)", bar: "#64748b" },
};

/** Lives in Settings: visual swatch card with name visible, synced with profiles and command palette. */
export default function SkinPicker() {
  const [skin, setSkin] = useState<SkinId>(loadSkin);

  useEffect(() => subscribeSkin(() => setSkin(loadSkin())), []);

  return (
    <SettingsSection id="appearance-title" title={t("theme.title")}>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="radiogroup" aria-labelledby="appearance-title">
        {SKINS.map((s) => {
          const active = skin === s.id;
          const swatch = SWATCH_BG[s.id];
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => {
                setSkin(s.id);
                applySkin(s.id);
              }}
              className={`canto-hit flex min-h-9 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-xs transition-colors ${
                active
                  ? "border-accent bg-accent/12 font-medium text-fg"
                  : "border-edge bg-ink/40 text-muted hover:border-line hover:bg-hover/60 hover:text-fg"
              }`}
            >
              <span
                aria-hidden="true"
                className="relative grid h-5 w-6 shrink-0 grid-rows-[5px_1fr] gap-0.5 overflow-hidden rounded border border-line/40 p-0.5"
                style={{ background: swatch.bg }}
              >
                <span className="rounded-xs" style={{ background: swatch.bar }} />
                <span className="size-2 self-end justify-self-end rounded-full" style={{ background: swatch.dot ?? s.sample }} />
              </span>
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
            </button>
          );
        })}
      </div>
    </SettingsSection>
  );
}
