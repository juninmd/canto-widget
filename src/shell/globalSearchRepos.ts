import { api, type RepoInfo } from "../lib/api";
import { foldIncludes } from "../lib/fold";

export type RepoHit = { repo: RepoInfo; forge: "github" | "gitlab" };

/** Repositories already held by the Repos tab (RAM or sealed disk copy): no request goes out for a search. */
export async function cachedRepos(low: string): Promise<RepoHit[]> {
  const hits: RepoHit[] = [];
  for (const forge of ["github", "gitlab"] as const) {
    // A forge that is not connected rejects: it simply has no repository to offer.
    const pages = await api.reposCached(forge).catch(() => []);
    for (const page of pages)
      for (const repo of page.repos)
        if (foldIncludes(repo.full_name, low) || foldIncludes(repo.description, low)) hits.push({ repo, forge });
  }
  return hits;
}
