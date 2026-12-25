import type { uiClipAgenda as source } from "../pt-BR/uiClipAgenda";

export const uiClipAgenda: Record<keyof typeof source, string> = {
  "clipui.lockBadge": "Encrypted in the vault, kept out of backups",
  "clipui.more": "clipboard actions",
  "clipui.clearMenu": "Clear history…",
  "clipui.chipAll": "All",
  "clipui.pinned": "Pinned",
  "clipui.recent": "Recent",
  "clipui.settingsTitle": "Clipboard history",
  "clipui.settingsMaxPinned": "Maximum pinned items",
  "clipui.settingsHint": "Pinned items survive clearing and the history limit.",
  "clipui.settingsImages": "Keep copied images",
  "clipui.settingsImagesHint": "Screenshots and images up to 20 MB go into the history, encrypted in the vault. The 20 most recent stay, plus up to 20 pinned.",
  "agendaui.more": "agenda actions",
  "agendaui.testAlert": "Test alert",
  "agendaui.lead": "Alert 1 min before",
  "clips.title": "copied items",
  "clips.preview": "preview of the chosen item",
  "clips.hint": "↑ ↓ choose · Enter copies · Esc closes",
  "clips.copy": "copy",
  "clips.partial": "preview of the first {n} characters",
  "shortcuts.clips": "copied items with a preview, from any app",
};
