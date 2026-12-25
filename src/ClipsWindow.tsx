import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { listen } from "@tauri-apps/api/event";
import { t } from "./i18n";
import { api, errText, type ClipItem } from "./lib/api";
import { useLatestRequest } from "./lib/useLatestRequest";
import { useSharedPrivacy } from "./lib/privacy";
import { CLIPS_EVENT } from "./features/alerts/alertEvents";
import { clipLine, itemKind } from "./features/clipboard/clip";
import ClipPreview from "./features/clipboard/ClipPreview";
import ClipKindTile from "./features/clipboard/ClipKindTile";
import ClipThumb from "./features/clipboard/ClipThumb";
import SearchField from "./components/SearchField";
import { PinIcon } from "./components/Icons";

const LIST = "canto-clips";
const optionId = (id: string) => `${LIST}-${id}`;
/** Past this nobody scrolls: the search is quicker. */
const MAX_ROWS = 200;

/** The shortcut's own window: arrows choose, the preview sits beside, Enter copies and leaves, Esc leaves. Never pastes by itself. */
export default function ClipsWindow() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<ClipItem[] | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const busy = useRef(false);
  const privacy = useSharedPrivacy();
  const { bump, isLatest } = useLatestRequest();

  useEffect(() => {
    const open = () => {
      setQuery("");
      setPicked(null);
      setError("");
      setOpened((n) => n + 1);
      input.current?.focus();
    };
    // Out of sight, the decrypted texts leave the page too; coming back reads them again.
    const leave = () => {
      bump();
      setItems(null);
    };
    const back = () => setOpened((n) => n + 1);
    input.current?.focus();
    const stop = listen(CLIPS_EVENT, open);
    window.addEventListener("blur", leave);
    window.addEventListener("focus", back);
    return () => {
      void stop.then((f) => f(), () => {});
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", back);
    };
  }, [bump]);

  const load = useCallback(
    async (q: string) => {
      const id = bump();
      try {
        const list = await api.clipList(q);
        if (isLatest(id)) setItems(list.items.slice(0, MAX_ROWS));
      } catch (e) {
        if (isLatest(id)) setError(errText(e));
      }
    },
    [bump, isLatest],
  );
  // The window is created hidden at startup: nothing is decrypted until the shortcut opens it.
  useEffect(() => {
    if (opened > 0) void load(query);
  }, [query, opened, load]);

  const list = items ?? [];
  const at = Math.max(0, list.findIndex((i) => i.id === picked));
  const item = list[at];

  useEffect(() => {
    if (item) document.getElementById(optionId(item.id))?.scrollIntoView?.({ block: "nearest" });
  }, [item]);

  const close = () => void api.captureClose().catch((e: unknown) => setError(errText(e)));

  async function copy(id: string) {
    if (busy.current) return;
    busy.current = true;
    setError("");
    try {
      await api.clipCopy(id);
      await api.captureClose();
    } catch (e) {
      setError(errText(e));
    } finally {
      busy.current = false;
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") return close();
    // The preview and its button keep their own keys (scrolling, pressing).
    if (e.target !== input.current || e.nativeEvent.isComposing) return;
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 8, PageUp: -8 }[e.key];
    if (step !== undefined && list.length > 0) {
      e.preventDefault();
      // One step past the end comes round to the other side; a page stops at it.
      const to = Math.abs(step) === 1 ? (at + step + list.length) % list.length : Math.min(list.length - 1, Math.max(0, at + step));
      setPicked(list[to].id);
    } else if (e.key === "Enter" && item) {
      e.preventDefault();
      void copy(item.id);
    }
  }

  return (
    <div onKeyDown={onKeyDown} className="flex h-screen flex-col gap-2 rounded-2xl border border-edge bg-panel p-3 text-fg">
      <SearchField
        value={query}
        onChange={(q) => {
          setQuery(q);
          setPicked(null);
        }}
        label={t("clipboard.searchLabel")}
        placeholder={t("clipboard.searchPlaceholder")}
        inputRef={input}
        listbox={{ id: LIST, active: item && optionId(item.id) }}
      />
      <div className="flex min-h-0 flex-1 gap-3">
        <ul id={LIST} role="listbox" aria-label={t("clips.title")} className="flex w-[250px] shrink-0 flex-col gap-0.5 overflow-y-auto">
          {list.map((i) => {
            const kind = itemKind(i);
            return (
              <li
                key={i.id}
                id={optionId(i.id)}
                role="option"
                aria-selected={i === item}
                // Keeps the focus, and so the arrows, in the search box.
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setPicked(i.id)}
                onDoubleClick={() => void copy(i.id)}
                className="flex shrink-0 cursor-default items-center gap-2 rounded-lg border border-transparent p-1 pr-2 hover:bg-hover aria-selected:border-accent aria-selected:bg-active"
              >
                {kind === "image" ? (
                  <ClipThumb id={i.id} alt="" blur={privacy} className="size-9 object-cover" />
                ) : (
                  <ClipKindTile kind={kind} color={kind === "color" ? i.preview.trim() : undefined} blur={privacy} />
                )}
                <span className={`min-w-0 flex-1 truncate text-xs ${privacy ? "blur-sm select-none" : ""}`}>{clipLine(i)}</span>
                {i.pinned && <PinIcon filled className="size-3 shrink-0 text-accent-text" />}
              </li>
            );
          })}
        </ul>
        {item ? (
          <ClipPreview
            key={item.id}
            item={item}
            privacy={privacy}
            action={
              <button type="button" onClick={() => void copy(item.id)} className="canto-hit shrink-0 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-on-accent">
                {t("clips.copy")}
              </button>
            }
          />
        ) : (
          items && <p className="grid flex-1 place-items-center text-xs text-muted">{t(query ? "clipboard.emptySearch" : "clipboard.empty")}</p>
        )}
      </div>
      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : (
        <p className="text-[11px] text-faint">{t("clips.hint")}</p>
      )}
    </div>
  );
}
