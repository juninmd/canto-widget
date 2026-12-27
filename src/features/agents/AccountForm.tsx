import { useId, useState, type FormEvent } from "react";
import { api, type AgentsView, type AgentTool } from "../../lib/api";
import { t, type MessageKey } from "../../i18n";
import { Panel } from "../../components/Panel";

const FIELD = "canto-field min-h-8 w-full px-3 py-1.5 text-xs";
/** `folder`: where a second account lives, in the tool's own words. `file`: what gets the lines that call Canto. */
const TOOLS: Record<AgentTool, { name: string; folder?: string; env?: string; file?: string; hint: MessageKey }> = {
  claude: { name: "Claude Code", folder: "~/.claude", env: "CLAUDE_CONFIG_DIR", file: "settings.json", hint: "agents.add.claude" },
  codex: { name: "Codex", folder: "~/.codex", env: "CODEX_HOME", file: "hooks.json", hint: "agents.add.codex" },
  opencode: { name: "OpenCode", folder: "~/.config/opencode", env: "OPENCODE_CONFIG_DIR", file: "plugins/canto.js", hint: "agents.add.opencode" },
  litellm: { name: "LiteLLM", hint: "agents.add.litellm" },
  antigravity: { name: "Antigravity", file: "~/.gemini/config/hooks.json", hint: "agents.add.antigravity" },
};

type Props = { busy: boolean; run: (change: () => Promise<AgentsView>) => Promise<boolean>; onDone: () => void };

/** One account at a time. Nothing is written to a tool before the button, and the form says where it will be. */
export default function AccountForm({ busy, run, onDone }: Props) {
  const id = useId();
  const [tool, setTool] = useState<AgentTool>("claude");
  const [name, setName] = useState("");
  const [folder, setFolder] = useState("");
  const [url, setUrl] = useState("");
  const [key, setKey] = useState("");
  const about = TOOLS[tool];
  const file = about.folder && about.file ? `${folder.trim().replace(/[\\/]+$/, "") || about.folder}/${about.file}` : about.file;
  const missing = tool === "litellm" && (!url.trim() || !key.trim());

  async function add(e: FormEvent) {
    e.preventDefault();
    if (busy || missing) return;
    // What was typed stays when it fails, to be fixed instead of typed again.
    if (await run(() => api.agentsAdd(tool, { name, folder: about.folder ? folder : "", url, key }))) onDone();
  }

  return (
    <Panel>
      <form onSubmit={(e) => void add(e)} aria-label={t("agents.add")} className="flex flex-col gap-2">
        <label htmlFor={`${id}-tool`} className="text-[11px] font-medium text-muted">
          {t("agents.add.tool")}
        </label>
        <select id={`${id}-tool`} value={tool} onChange={(e) => setTool(e.target.value as AgentTool)} className={FIELD}>
          {(Object.keys(TOOLS) as AgentTool[]).map((k) => (
            <option key={k} value={k}>
              {TOOLS[k].name}
            </option>
          ))}
        </select>
        <input value={name} onChange={(e) => setName(e.target.value)} aria-label={t("agents.add.name")} placeholder={t("agents.add.namePlaceholder")} maxLength={40} autoComplete="off" className={FIELD} />
        {about.folder && (
          <>
            <input value={folder} onChange={(e) => setFolder(e.target.value)} aria-label={t("agents.add.folder")} aria-describedby={`${id}-folder`} placeholder={about.folder} autoComplete="off" spellCheck={false} className={FIELD} />
            <p id={`${id}-folder`} className="text-[10.5px] leading-snug text-faint">
              {t("agents.add.folderHint", { env: about.env ?? "" })}
            </p>
          </>
        )}
        {tool === "litellm" && (
          <>
            <input value={url} onChange={(e) => setUrl(e.target.value)} aria-label={t("agents.add.url")} placeholder="https://…" autoComplete="off" spellCheck={false} className={FIELD} />
            <input type="password" value={key} onChange={(e) => setKey(e.target.value)} aria-label={t("agents.add.key")} placeholder={t("agents.add.key")} autoComplete="off" className={FIELD} />
          </>
        )}
        <p className="text-[11px] leading-snug text-muted">
          {t(about.hint)}
          {file && ` ${t("agents.add.writes", { file })}`}
        </p>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onDone} className="canto-hit min-h-8 rounded-lg px-3 text-xs text-muted hover:bg-hover hover:text-fg">
            {t("common.cancel")}
          </button>
          <button type="submit" disabled={busy || missing} className="canto-hit min-h-8 rounded-lg bg-accent px-3 text-xs font-semibold text-on-accent disabled:opacity-40">
            {busy ? t("agents.add.busy") : t("agents.add.submit")}
          </button>
        </div>
      </form>
    </Panel>
  );
}
