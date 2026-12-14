import { useState } from "react";
import { t } from "../../i18n";
import { money, parseMoney } from "./steam";

/** The price wanted for one wishlist game: a chip with the target, or a button to set it. The bell rings at it. */
export default function SteamTarget({ name, target, cents, currency, onSet }: {
  name: string;
  target: number;
  cents: number | undefined;
  currency: string;
  onSet: (cents: number) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const hit = target > 0 && cents !== undefined && cents > 0 && cents <= target;
  const btn = "canto-hit min-h-7 rounded-lg border border-edge px-2 text-[11px] text-muted hover:bg-hover hover:text-fg";

  const save = () => {
    const typed = parseMoney(text);
    if (typed === null) return;
    onSet(typed);
    setEditing(false);
  };

  if (editing) {
    return (
      <form
        className="mt-0.5 flex items-center gap-1.5 pl-1"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <input
          autoFocus
          inputMode="decimal"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          aria-label={t("steam.target.label", { name })}
          placeholder={t("steam.target.placeholder")}
          className="min-h-7 w-28 rounded-lg border border-edge bg-ink px-2 text-xs text-fg"
        />
        <button type="submit" className={btn} disabled={parseMoney(text) === null}>{t("steam.target.save")}</button>
        {target > 0 && (
          <button type="button" className={btn} onClick={() => { onSet(0); setEditing(false); }}>{t("steam.target.clear")}</button>
        )}
        <button type="button" className={btn} onClick={() => setEditing(false)}>{t("steam.target.cancel")}</button>
      </form>
    );
  }
  return (
    <div className="mt-0.5 flex items-center gap-1.5 pl-1">
      <button
        type="button"
        className={btn}
        aria-label={t(target > 0 ? "steam.target.edit" : "steam.target.set", { name })}
        onClick={() => {
          setText(target > 0 ? (target / 100).toFixed(2).replace(".", ",") : "");
          setEditing(true);
        }}
      >
        {target > 0 ? t("steam.target.chip", { value: money(target, currency) }) : t("steam.target.add")}
      </button>
      {hit && <span className="rounded bg-accent/15 px-1.5 text-[11px] font-semibold text-accent-text">{t("steam.target.hit")}</span>}
    </div>
  );
}
