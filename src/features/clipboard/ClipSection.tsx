import { useEffect, useId, useRef, useState } from "react";
import { api } from "../../lib/api";
import { parseMaxPinned } from "./clip";
import { t } from "../../i18n";
import { SettingsSection } from "../settings/SettingsSection";
import { useSectionError } from "../settings/useSectionError";
import { Row, RowGroup, SwitchRow } from "../settings/controls";
import { IS_MOBILE } from "../../lib/platform";

/** How many items the clipboard history lets stay pinned, and whether it keeps copied images. */
export default function ClipSection({ onError }: { onError: (m: string) => void }) {
  const [text, setText] = useState("100");
  const [images, setImages] = useState<boolean | null>(null);
  // Until the first answer, or while typing, a late reply must not overwrite the field.
  const touched = useRef(false);
  const turn = useRef(0);
  const inputId = useId();
  const { error, fail, clear } = useSectionError(onError);

  useEffect(() => {
    let alive = true;
    api
      .clipList("")
      .then((list) => {
        if (!alive) return;
        if (!touched.current && typeof list?.max_pinned === "number") setText(String(list.max_pinned));
        setImages((now) => now ?? list?.images ?? null);
      })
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
      await api.clipPrefsSet({ maxPinned: max });
    } catch (e) {
      if (mine === turn.current) fail(e);
    }
  }

  async function keepImages(on: boolean) {
    setImages(on);
    clear();
    try {
      await api.clipPrefsSet({ images: on });
    } catch (e) {
      setImages(!on);
      fail(e);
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
        {!IS_MOBILE && images !== null && (
          <SwitchRow checked={images} onChange={(on) => void keepImages(on)} label={t("clipui.settingsImages")} hint={t("clipui.settingsImagesHint")} />
        )}
      </RowGroup>
    </SettingsSection>
  );
}
