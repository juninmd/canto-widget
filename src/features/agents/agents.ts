import { LOCALE } from "../../i18n";
import type { HarnessView, McpCall } from "../../lib/api";
import { fold, foldIncludes } from "../../lib/fold";
import { plainNotes } from "../../lib/releaseNotes";

export type AgentFilter = "all" | "installed" | "missing" | "release";
export type AgentCounts = { all: number; installed: number; missing: number; release: number };
export const SUMMARY_LINES = 5;
export const PREVIEW_LINES = 2;

export function installedCount(views: readonly Pick<HarnessView, "installed">[]): number {
  return views.filter((v) => v.installed).length;
}

export function agentCounts(views: readonly Pick<HarnessView, "installed" | "release">[]): AgentCounts {
  const installed = installedCount(views);
  return {
    all: views.length,
    installed,
    missing: views.length - installed,
    release: views.filter((v) => v.release !== null).length,
  };
}

/** Every word typed must match one of the agent's identifying fields, accents and case aside. */
export function filterAgents(views: readonly HarnessView[], query: string, filter: AgentFilter): HarnessView[] {
  const needle = fold(query.trim());
  return views.filter((view) => {
    if (filter === "installed" && !view.installed) return false;
    if (filter === "missing" && view.installed) return false;
    if (filter === "release" && !view.release) return false;
    if (!needle) return true;
    const haystack = [view.name, view.id, view.repo, view.site, view.path ?? "", view.install_tool, view.install_command, view.release?.tag ?? ""];
    return haystack.some((field) => foldIncludes(String(field), needle));
  });
}

/** Release notes arrive as Markdown: keep the words, drop markup, links and any HTML tags. */
export function sanitizeNotes(markdown: string): string {
  return plainNotes(markdown)
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .trim();
}

export function releaseSummary(notes: string, lines = SUMMARY_LINES): string {
  return sanitizeNotes(notes).split("\n").slice(0, lines).join("\n").trim();
}

export function notesPreview(text: string, lines = PREVIEW_LINES): { preview: string; truncated: boolean } {
  const all = text.split("\n");
  return { preview: all.slice(0, lines).join("\n"), truncated: all.length > lines };
}

/** A local date; an empty or broken `published_at` gives "" so the card simply omits it. */
export function releaseDate(iso: string): string {
  const at = new Date(iso);
  if (iso.trim() === "" || Number.isNaN(at.getTime())) return "";
  return at.toLocaleDateString(LOCALE, { day: "2-digit", month: "short", year: "numeric" });
}

export function isSafeExternalUrl(raw: string): boolean {
  if (!raw || raw.length > 2048 || /[\s\u0000-\u001f]/.test(raw)) return false;
  try {
    const url = new URL(raw);
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname !== "" && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** GitHub release links are only trusted under github.com over HTTPS. */
export function safeReleaseUrl(view: Pick<HarnessView, "release">): string | null {
  const raw = view.release?.url ?? "";
  if (!raw || !isSafeExternalUrl(raw)) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && url.hostname === "github.com" ? raw : null;
  } catch {
    return null;
  }
}

export function safeSiteUrl(view: Pick<HarnessView, "site">): string | null {
  return view.site && isSafeExternalUrl(view.site) ? view.site : null;
}

export function agentSource(view: Pick<HarnessView, "repo" | "site">): string {
  if (view.repo) return view.repo;
  const site = safeSiteUrl({ site: view.site });
  if (!site) return "";
  try {
    return new URL(site).hostname;
  } catch {
    return "";
  }
}

/** Hides the port and path of the local MCP endpoint: the full address stays in Settings. */
export function maskEndpoint(raw: string): string {
  const text = raw.trim();
  if (!text) return "";
  try {
    const url = new URL(text);
    const port = url.port ? ":••••" : "";
    const path = url.pathname && url.pathname !== "/" ? "/••••" : "";
    return `${url.protocol}//${url.hostname}${port}${path}`;
  } catch {
    return text.length <= 4 ? "••••" : `${text.slice(0, 4)}••••`;
  }
}

/** The latest calls first, capped to keep the compact MCP card short. */
export function recentCalls(calls: readonly McpCall[], limit = 3): McpCall[] {
  return calls.slice(-limit).reverse();
}
