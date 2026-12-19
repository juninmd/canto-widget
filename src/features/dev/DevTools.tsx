import { useState } from "react";
import { t } from "../../i18n";
import { ShieldGlyph } from "./DevIcons";
import ToolJwt from "./ToolsJwt";
import { ToolBase64, ToolJson, ToolUrl } from "./ToolsData";
import { ToolDiff, ToolHash, ToolRegex, ToolTime, ToolUuid } from "./ToolsMore";

export type Tool = "json" | "jwt" | "base64" | "url" | "uuid" | "hash" | "time" | "regex" | "diff";
export const TOOLS: Tool[] = ["json", "jwt", "base64", "url", "uuid", "hash", "time", "regex", "diff"];
const KEY = "canto.devTool";

function saved(): Tool {
  try {
    const raw = localStorage.getItem(KEY);
    return TOOLS.includes(raw as Tool) ? (raw as Tool) : "json";
  } catch {
    return "json";
  }
}

/** Nine small tools that run in the webview: nothing is sent anywhere. */
export default function DevTools({ initial }: { initial?: Tool }) {
  const [tool, setTool] = useState<Tool>(initial ?? saved);
  const pick = (next: Tool) => {
    setTool(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Private mode: the tool lasts until the window closes.
    }
  };
  function move(e: React.KeyboardEvent, i: number) {
    let to: number | undefined;
    if (e.key === "ArrowRight") to = (i + 1) % TOOLS.length;
    else if (e.key === "ArrowLeft") to = (i - 1 + TOOLS.length) % TOOLS.length;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = TOOLS.length - 1;
    if (to === undefined) return;
    e.preventDefault();
    pick(TOOLS[to]);
    document.getElementById(`dev-tool-tab-${TOOLS[to]}`)?.focus();
  }
  return (
    <>
      <div role="tablist" aria-label={t("dev.tools.pick")} className="flex shrink-0 flex-wrap gap-x-4 border-b border-edge">
        {TOOLS.map((k, i) => (
          <button
            key={k}
            id={`dev-tool-tab-${k}`}
            type="button"
            role="tab"
            aria-selected={tool === k}
            aria-controls="dev-tool-panel"
            tabIndex={tool === k ? 0 : -1}
            onClick={() => pick(k)}
            onKeyDown={(e) => move(e, i)}
            className={`canto-hit relative -mb-px min-h-[30px] shrink-0 whitespace-nowrap border-b-2 px-0.5 text-[12px] transition-colors focus-visible:rounded-sm focus-visible:outline-offset-[-2px] ${
              tool === k
                ? "border-accent font-semibold text-fg"
                : "border-transparent text-muted hover:border-line/50 hover:text-fg"
            }`}
          >
            {t(`dev.tool.${k}`)}
          </button>
        ))}
      </div>
      <div
        id="dev-tool-panel"
        role="tabpanel"
        aria-labelledby={`dev-tool-tab-${tool}`}
        className="flex shrink-0 flex-col gap-3 rounded-xl border border-edge bg-ink/40 p-3"
      >
        <p className="flex items-center gap-1.5 text-[11px] leading-snug text-faint">
          <span aria-hidden="true" className="shrink-0 text-accent-text">
            <ShieldGlyph />
          </span>
          {t("dev.tool.note")}
        </p>
        {tool === "json" && <ToolJson />}
        {tool === "jwt" && <ToolJwt />}
        {tool === "base64" && <ToolBase64 />}
        {tool === "url" && <ToolUrl />}
        {tool === "uuid" && <ToolUuid />}
        {tool === "hash" && <ToolHash />}
        {tool === "time" && <ToolTime />}
        {tool === "regex" && <ToolRegex />}
        {tool === "diff" && <ToolDiff />}
      </div>
    </>
  );
}
