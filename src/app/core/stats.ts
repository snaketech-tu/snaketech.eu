import snapshot from './stats.json';

/** Public GitHub numbers of a repository, refreshed at build time by tools/fetch-stats.mjs. */
export interface RepoStats {
  stars: number | null;
  /** Tag of the latest release. */
  release: string | null;
  /** Downloads of release files, summed over all releases. */
  downloads: number | null;
}

const repos: Record<string, RepoStats> = snapshot.repos;

/** Small numbers say little, so they are only shown from these values up. */
const MIN_STARS = 10;
const MIN_DOWNLOADS = 100;

export interface StatFacts {
  release: string | null;
  stars: number | null;
  downloads: number | null;
}

/** The numbers worth showing for a repository URL, or null when there are none. */
export function statsFor(repoUrl: string | undefined): StatFacts | null {
  const slug = repoUrl?.replace('https://github.com/', '');
  const stats = slug ? repos[slug] : undefined;
  if (!stats) return null;
  const facts: StatFacts = {
    release: stats.release,
    stars: stats.stars !== null && stats.stars >= MIN_STARS ? stats.stars : null,
    downloads:
      stats.downloads !== null && stats.downloads >= MIN_DOWNLOADS ? stats.downloads : null,
  };
  return facts.release || facts.stars !== null || facts.downloads !== null ? facts : null;
}
