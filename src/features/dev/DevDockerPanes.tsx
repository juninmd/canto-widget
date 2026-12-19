import { t } from "../../i18n";
import { bytes } from "../system/system";
import ConfirmButton from "../../components/ConfirmButton";
import EmptyState from "../../components/EmptyState";
import { DockerGlyph, TrashGlyph } from "./DevIcons";
import type { DockerState } from "./devTypes";
import { reclaimable, unused } from "./docker";
import { IconButton, Panel } from "./DevBits";

const CARD = "flex flex-col divide-y divide-edge/60 overflow-hidden rounded-xl border border-edge/80 bg-ink/35";
const ROW = "flex items-center gap-2 px-3 py-2.5";
const NAME = "truncate font-mono text-[11.5px] font-medium text-fg";

function Cleaner({ text, count, onPrune }: { text: string; count: number; onPrune: () => void }) {
  return (
    <Panel className="flex-row items-center gap-2 py-2">
      <span className="min-w-0 flex-1 text-[11.5px] leading-snug text-muted">{text}</span>
      <ConfirmButton
        ask={t("dev.docker.pruneAsk")}
        yes={t("dev.docker.prune")}
        onConfirm={onPrune}
        disabled={count === 0}
        className="canto-hit min-h-[26px] shrink-0 rounded-md border border-accent/40 bg-accent/12 px-2.5 text-[11px] font-semibold text-accent-text transition-colors hover:bg-accent/20 disabled:cursor-default disabled:opacity-40"
      >
        {t("dev.docker.prune")}
      </ConfirmButton>
    </Panel>
  );
}

function EmptyList() {
  return (
    <ul>
      <EmptyState icon={<DockerGlyph />} title={t("dev.docker.emptyList")} />
    </ul>
  );
}

export function DockerImagesPane({ state, onPrune, onAction }: { state: DockerState; onPrune: () => void; onAction: (kind: string, target: string) => void }) {
  const unusedImages = unused(state.images);
  return (
    <>
      <Cleaner
        count={unusedImages.length}
        onPrune={onPrune}
        text={t("dev.docker.unusedImages", { n: unusedImages.length, size: bytes(reclaimable(state.images)) })}
      />
      {state.images.length === 0 ? (
        <EmptyList />
      ) : (
        <ul className={CARD}>
          {state.images.map((i) => (
            <li key={i.id + i.name} className={ROW}>
              <div className="min-w-0 flex-1">
                <p className={NAME}>{i.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-faint">
                  <span className="tabular-nums">{bytes(i.size)}</span>
                  <span>·</span>
                  <span>{i.age}</span>
                  <span>·</span>
                  <span className={`inline-flex items-center gap-1 font-medium ${i.used ? "text-ok" : "text-warn"}`}>
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${i.used ? "bg-ok" : "bg-warn"}`} />
                    {i.used ? t("dev.docker.inUse") : t("dev.docker.unused")}
                  </span>
                </p>
              </div>
              <IconButton label={t("dev.docker.remove", { name: i.name })} danger disabled={i.used} onClick={() => onAction("rmi", i.id)}>
                <TrashGlyph />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function DockerVolumesPane({ state, onPrune, onAction }: { state: DockerState; onPrune: () => void; onAction: (kind: string, target: string) => void }) {
  const unusedVolumes = unused(state.volumes);
  return (
    <>
      <Cleaner
        count={unusedVolumes.length}
        onPrune={onPrune}
        text={t("dev.docker.unusedVolumes", { n: unusedVolumes.length })}
      />
      {state.volumes.length === 0 ? (
        <EmptyList />
      ) : (
        <ul className={CARD}>
          {state.volumes.map((v) => (
            <li key={v.name} className={ROW}>
              <div className="min-w-0 flex-1">
                <p className={NAME}>{v.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-faint">
                  <span className={`inline-flex items-center gap-1 font-medium ${v.used ? "text-ok" : "text-warn"}`}>
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${v.used ? "bg-ok" : "bg-warn"}`} />
                    {v.used ? t("dev.docker.inUse") : t("dev.docker.unused")}
                  </span>
                  <span>·</span>
                  <span>{v.detail}</span>
                </p>
              </div>
              <IconButton label={t("dev.docker.remove", { name: v.name })} danger disabled={v.used} onClick={() => onAction("volume-rm", v.name)}>
                <TrashGlyph />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function DockerNetworksPane({ state }: { state: DockerState }) {
  if (state.networks.length === 0) return <EmptyList />;
  return (
    <ul className={CARD}>
      {state.networks.map((n) => (
        <li key={n.name} className={ROW}>
          <div className="min-w-0 flex-1">
            <p className={NAME}>{n.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-faint">{n.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
