import { createContext, useContext, useId, type ReactNode } from "react";
import { LockIcon } from "../../components/Icons";
import { t } from "../../i18n";

/** Sections sit one heading level under whatever holds them: the group, or the sensitive zone inside it. */
const LevelContext = createContext<3 | 4>(3);

export function SettingsSection({ id, title, error, className = "", children }: {
  id?: string;
  title: string;
  error?: string;
  className?: string;
  children: ReactNode;
}) {
  const auto = useId();
  const headingId = id ?? auto;
  const Heading = useContext(LevelContext) === 3 ? "h3" : "h4";
  return (
    <div role="group" aria-labelledby={headingId} className={`flex flex-col gap-2.5 ${className}`}>
      <Heading id={headingId} className="text-[11px] font-semibold uppercase tracking-[0.08em] text-accent-text">
        {title}
      </Heading>
      {children}
      {error && (
        <p role="alert" className="break-words rounded-lg border border-danger/30 bg-danger/10 px-2.5 py-1.5 text-[11px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

/** Password, backup and sync: one frame and a heading so they read as the careful part. */
export function SensitiveZone({ children }: { children: ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id} className="flex flex-col gap-4 rounded-xl border border-danger/35 bg-danger/[0.04] p-3">
      <div className="flex items-center gap-1.5 text-danger">
        <span aria-hidden className="grid size-5 shrink-0 place-items-center rounded-md bg-danger/15">
          <LockIcon />
        </span>
        <h3 id={id} className="text-[11px] font-semibold uppercase tracking-[0.08em] text-danger">
          {t("settings.sensitive")}
        </h3>
      </div>
      <LevelContext.Provider value={4}>{children}</LevelContext.Provider>
    </div>
  );
}
