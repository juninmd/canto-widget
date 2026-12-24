import { useEffect, useRef, useState } from "react";
import { api, errText, type ReadsView } from "../../lib/api";
import { t } from "../../i18n";

const LINK = "canto-hit min-h-[24px] shrink-0 rounded-md px-1.5 hover:bg-hover hover:text-fg active:bg-active";

/** Feed chips with the two-step remove and the add form; Rust validates the address before it lands here. */
export default function FeedList({
  view,
  onChanged,
  onError,
}: {
  view: ReadsView;
  onChanged: (view: ReadsView) => void;
  onError: (message: string) => void;
}) {
  const [adding, setAdding] = useState(false);
  // Removing asks twice: the first click arms the chip, the second one (on "remover o feed") removes it.
  const [armed, setArmed] = useState("");
  const [removing, setRemoving] = useState("");
  // The confirm button unmounts when the chip disarms: focus goes back to that feed's ✕ instead of <body>.
  const crosses = useRef(new Map<string, HTMLButtonElement>());
  const refocus = useRef("");
  useEffect(() => {
    if (armed || !refocus.current) return;
    crosses.current.get(refocus.current)?.focus();
    refocus.current = "";
  }, [armed]);

  function disarm(url: string) {
    refocus.current = url;
    setArmed("");
  }

  async function remove(url: string) {
    if (removing) return;
    setRemoving(url);
    try {
      onChanged(await api.readsRemove(url));
      setArmed("");
    } catch (e) {
      onError(errText(e));
      disarm(url);
    } finally {
      setRemoving("");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1 text-[10px]">
      <span className="text-faint">{t("reads.feeds")}</span>
      {view.feeds.map((feed) => {
        const label = feed.label || feed.url;
        return (
          <span
            key={feed.url}
            data-feed={feed.url}
            title={feed.error ?? feed.url}
            className={`flex items-center gap-1 rounded-full px-2 py-0.5 ${feed.error ? "bg-danger/15 text-danger" : "bg-edge text-muted"}`}
          >
            {label}
            {armed === feed.url ? (
              <button
                type="button"
                autoFocus
                aria-disabled={removing === feed.url}
                aria-busy={removing === feed.url}
                aria-label={t("reads.removeTitle", { label })}
                onClick={() => void remove(feed.url)}
                onBlur={() => removing !== feed.url && setArmed("")}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    e.stopPropagation();
                    disarm(feed.url);
                  }
                }}
                className="rounded-full bg-danger/15 px-1.5 font-semibold text-danger hover:bg-danger/25 aria-disabled:opacity-60"
              >
                {t("reads.remove")}
              </button>
            ) : (
              <button
                type="button"
                ref={(node) => {
                  if (node) crosses.current.set(feed.url, node);
                  else crosses.current.delete(feed.url);
                }}
                aria-label={t("reads.removeTitle", { label })}
                onClick={() => setArmed(feed.url)}
                className="text-faint hover:text-danger"
              >
                ✕
              </button>
            )}
          </span>
        );
      })}
      <button
        type="button"
        aria-label={t("reads.add.title")}
        title={t("reads.add.title")}
        aria-expanded={adding}
        onClick={() => setAdding((on) => !on)}
        className={LINK}
      >
        +
      </button>
      {adding && (
        <AddFeed
          autoFocus
          onAdded={(next) => {
            onChanged(next);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}

/** Added one at a time and only after Rust confirms it parses. */
export function AddFeed({ onAdded, autoFocus = false }: { onAdded: (view: ReadsView) => void; autoFocus?: boolean }) {
  const [feed, setFeed] = useState("");
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);

  async function save() {
    if (working) return;
    setWorking(true);
    try {
      onAdded(await api.readsAdd(feed));
      setFeed("");
      setError("");
    } catch (e) {
      setError(errText(e));
    } finally {
      setWorking(false);
    }
  }

  return (
    <form
      className="flex flex-col gap-1"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <label className="text-[11px] text-muted" htmlFor="reads-add">
        {t("reads.add.label")}
      </label>
      <div className="flex items-center gap-1.5">
        <input
          id="reads-add"
          autoFocus={autoFocus}
          inputMode="url"
          value={feed}
          onChange={(e) => setFeed(e.target.value)}
          placeholder={t("reads.add.placeholder")}
          className="canto-field min-w-0 flex-1 px-2 py-1 text-xs"
        />
        <button type="submit" disabled={working || feed.trim() === ""} aria-busy={working} className={`${LINK} text-xs font-semibold text-accent-text`}>
          {working ? t("reads.add.working") : t("reads.add.submit")}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
    </form>
  );
}
