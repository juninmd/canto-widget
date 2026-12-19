import { useEffect, useId, useRef, useState } from "react";
import { api } from "../../lib/api";
import { parseMaxPinned } from "./clip";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { useSectionError } from "../settings/useSectionError";
import { Row, RowGroup } from "../settings/controls";

/** How many items the clipboard history lets stay pinned; it used to sit on the tab's top row. */
export default function ClipSection({ onError }: { onError: (m: string) => void }) {
  const [text, setText] = useState("100");
  // Until the first answer, or while typing, a late reply must not overwrite the field.
  const touched = useRef(false);
  const turn = useRef(0);
  const inputId = useId();
  const { error, fail, clear } = useSectionError(onError);

  useEffect(() => {
    let alive = true;
    api
      .clipList("")
      .then((list) => alive && !touched.current && typeof list?.max_pinned === "number" && setText(String(list.max_pinned)))
      .catch((e) => alive && fail(e));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function edit(next: string) {
    touched.current = true;
    setText(next);
    const max = parseMaxPinned(next);
    if (max === null) return;
    clear();
    const mine = ++turn.current;
    try {
      await api.clipSetMaxPinned(max);
    } catch (e) {
      if (mine === turn.current) fail(e);
    }
  }

  return (
    <SettingsSection title={t("clipui.settingsTitle")} error={error}>
      <RowGroup>
        <Row label={t("clipui.settingsMaxPinned")} hint={t("clipui.settingsHint")} htmlFor={inputId}>
          <input
            id={inputId}
            type="number"
            min={1}
            max={1000}
            value={text}
            title={t("clipboard.maxPinnedTitle")}
            onChange={(e) => void edit(e.target.value)}
            aria-label={t("clipboard.maxPinnedLabel")}
            aria-invalid={parseMaxPinned(text) === null}
            className="canto-field w-20 !rounded-lg px-2 py-1 text-right text-xs aria-invalid:border-danger"
          />
        </Row>
      </RowGroup>
    </SettingsSection>
  );
}
