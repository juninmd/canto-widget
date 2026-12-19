import { useEffect, useState } from "react";
import { api, type GithubProfile } from "../../lib/api";
import { t } from "../../i18n";
import { ExternalGlyph } from "./ForgeIcons";

/** The public profile behind a login, fetched once the person is picked; a failed lookup just leaves no card. */
export default function PersonCard({ login }: { login: string }) {
  const [profile, setProfile] = useState<GithubProfile | null>(null);

  useEffect(() => {
    let live = true;
    setProfile(null);
    api.githubProfile(login).then(
      (p) => live && setProfile(p),
      () => {},
    );
    return () => {
      live = false;
    };
  }, [login]);

  if (!profile) return null;
  const meta = [profile.company, profile.location].filter(Boolean).join(" · ");
  const facts = t("forge.person.facts", { repos: profile.public_repos, followers: profile.followers, year: profile.since });
  return (
    <section aria-label={t("forge.person.label", { login })} className="rounded-xl border border-edge bg-ink/40 px-3 py-2 text-xs">
      <p className="m-0 font-semibold text-fg">{profile.name || `@${profile.login}`}</p>
      {meta && <p className="m-0 text-muted">{meta}</p>}
      {profile.bio && <p className="m-0 mt-1 text-fg">{profile.bio}</p>}
      <p className="m-0 mt-1 text-faint">{profile.since > 0 ? facts : t("forge.person.factsNoYear", { repos: profile.public_repos, followers: profile.followers })}</p>
      {profile.url && (
        <a href={profile.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-text hover:underline">
          {t("forge.person.open")} <ExternalGlyph />
        </a>
      )}
    </section>
  );
}
