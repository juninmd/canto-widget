import { useId, useState, type ReactNode } from "react";
import type { HelperConfig, StripConfig } from "../../lib/api";
import { t } from "../../i18n";
import Canary from "../canary/Canary";
import { helperOf } from "../canary/helper";
import type { Mood } from "../canary/sprites";
import { Row, RowGroup, Segmented, Switch, SwitchRow } from "./controls";

type Job = "next" | "drop" | "pause" | "rain" | "birthday" | "close" | "ci";
const JOBS: readonly { job: Job; mood: Mood }[] = [
  { job: "next", mood: "letter" },
  { job: "drop", mood: "eat" },
  { job: "pause", mood: "pause" },
  { job: "rain", mood: "rain" },
  { job: "birthday", mood: "party" },
  { job: "close", mood: "wave" },
  { job: "ci", mood: "faint" },
];
/** What it does while looking after the CI, drawn under that switch. */
const CI_MOODS = ["sing", "faint", "helmet", "peck"] as const;
/** Before noon the day has hardly begun. */
const DAY_ENDS = Array.from({ length: 12 }, (_, i) => i + 12);
const NAME_CHARS = 16;

function JobRow({ mood, on, label, hint, onChange, children }: { mood: Mood; on: boolean; label: string; hint: string; onChange: (on: boolean) => void; children?: ReactNode }) {
  const hintId = useId();
  return (
    <div className="flex flex-col gap-2 px-3 py-2">
      <label className="flex min-h-[32px] cursor-pointer items-center gap-3">
        <span className={on ? "" : "opacity-50"}>
          <Canary mood={mood} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium text-fg">{label}</span>
          <span id={hintId} className="mt-0.5 block text-[11px] leading-snug text-faint">{hint}</span>
        </span>
        <Switch checked={on} onChange={onChange} label={label} describedBy={hintId} />
      </label>
      {on && children}
    </div>
  );
}

/** Saved on leaving the field, so the name isn't written letter by letter; blank goes back to the first one. */
function NameField({ name, onSave }: { name: string; onSave: (name: string) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== name) onSave(draft.trim());
    setDraft(null);
  };
  return (
    <Row label={t("settings.strip.helper.name")} htmlFor={id}>
      <input
        id={id}
        value={draft ?? name}
        maxLength={NAME_CHARS}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && commit()}
        className="canto-field w-36 px-2.5 py-1 text-xs"
      />
    </Row>
  );
}

/** The bird: its name, how it speaks and a switch for each thing it does, beside the pose it does it in. */
export default function StripCanary({ cfg, set }: { cfg: StripConfig; set: (patch: Partial<StripConfig>) => void }) {
  const on = cfg.canary !== false;
  const helper = helperOf(cfg);
  const change = (patch: Partial<HelperConfig>) => set({ helper: { ...helper, ...patch } });
  return (
    <RowGroup>
      <SwitchRow checked={on} onChange={(canary) => set({ canary })} label={t("settings.strip.canary")} hint={t("settings.strip.canaryHint")} />
      {on && (
        <>
          <NameField name={helper.name} onSave={(name) => change({ name })} />
          <div className="flex flex-col items-start gap-2 px-3 py-2">
            <div>
              <p className="text-xs font-medium text-fg">{t("settings.strip.helper.voice")}</p>
              <p className="mt-0.5 text-[11px] leading-snug text-faint">{t("settings.strip.helper.voiceHint")}</p>
            </div>
            <Segmented
              name="canary-voice"
              label={t("settings.strip.helper.voice")}
              value={helper.voice}
              onChange={(voice) => change({ voice })}
              options={[
                { value: "line", label: t("settings.strip.helper.voice.line") },
                { value: "pose", label: t("settings.strip.helper.voice.pose") },
              ]}
            />
          </div>
          {JOBS.map(({ job, mood }) => (
            <JobRow key={job} mood={mood} on={helper[job]} label={t(`settings.strip.helper.${job}`)} hint={t(`settings.strip.helper.${job}Hint`)} onChange={(v) => change({ [job]: v })}>
              {job === "close" && (
                <label className="flex items-center gap-2 pl-11 text-[11px] text-muted">
                  {t("settings.strip.helper.dayEnd")}
                  <select value={helper.day_end} onChange={(e) => change({ day_end: Number(e.target.value) })} className="canto-select">
                    {[...new Set([helper.day_end, ...DAY_ENDS])].sort((a, b) => a - b).map((h) => (
                      <option key={h} value={h}>
                        {`${String(h).padStart(2, "0")}:00`}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {job === "ci" && (
                <ul className="grid grid-cols-2 gap-2 pt-1 min-[360px]:grid-cols-4">
                  {CI_MOODS.map((m) => (
                    <li key={m} className="flex flex-col items-center gap-1 text-center text-[11px] leading-tight text-muted">
                      <Canary mood={m} />
                      {t(`settings.strip.canary.${m}`)}
                    </li>
                  ))}
                </ul>
              )}
            </JobRow>
          ))}
        </>
      )}
    </RowGroup>
  );
}
