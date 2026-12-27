import { invoke } from "@tauri-apps/api/core";

export type ClipMode = "json_pretty" | "json_compact" | "one_line" | "upper" | "lower";
/** Set only on image items, whose `preview` is empty. `bytes` is the size as kept. */
export type ClipImage = { width: number; height: number; bytes: number };
// `preview` is the first 500 characters; copying fetches the stored text in Rust.
export type ClipItem = { id: string; preview: string; chars: number; kept: number; truncated: boolean; copied_at: number; pinned: boolean; image?: ClipImage };
/** `revision` is absent from older backends and mocks; then every poll refetches. */
export type ClipList = { items: ClipItem[]; max_pinned: number; images?: boolean; revision?: string };

export const clipboardApi = {
  clipList: (query: string) => invoke<ClipList>("clip_list", { query }),
  /** A stamp of the history that costs one `stat`; the list is only fetched (and decrypted) again when it moves. */
  clipRevision: () => invoke<string | null>("clip_revision"),
  /** Phones only: reads the clipboard once; the desktop watches it in the background. */
  clipCapture: () => invoke<void>("clip_capture"),
  clipCopy: (id: string) => invoke<void>("clip_copy", { id }),
  /** Copies the item rewritten by `mode` (see `clipTransforms`); the history entry stays as it was. */
  clipCopyAs: (id: string, mode: ClipMode) => invoke<void>("clip_copy_as", { id, mode }),
  clipPin: (id: string) => invoke<void>("clip_pin", { id }),
  clipDelete: (id: string) => invoke<string | null>("clip_delete", { id }),
  clipClear: () => invoke<string | null>("clip_clear"),
  /** A small PNG as a `data:` URL; the full image stays in Rust. */
  clipThumb: (id: string) => invoke<string>("clip_thumb", { id }),
  /** The image on the pill, seen whole in the quick clips. */
  clipFreshOpen: () => invoke<void>("clip_fresh_open"),
  /** Hands the drag under way to the system, with the image as a file. */
  clipDrag: (id: string) => invoke<void>("clip_drag", { id }),
  /** Only what is passed changes. */
  clipPrefsSet: (prefs: { maxPinned?: number; images?: boolean }) => invoke<void>("clip_prefs_set", prefs),
};
