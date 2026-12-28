import { signal } from '@angular/core';
import snapshot from './stats.json';
import { store } from './store';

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
  const slug = slugOf(repoUrl);
  const stats = slug ? repos[slug] : undefined;
  if (!slug || !stats) return null;
  const facts: StatFacts = {
    release: liveReleases()[slug] ?? stats.release,
    stars: stats.stars !== null && stats.stars >= MIN_STARS ? stats.stars : null,
    downloads:
      stats.downloads !== null && stats.downloads >= MIN_DOWNLOADS ? stats.downloads : null,
  };
  return facts.release || facts.stars !== null || facts.downloads !== null ? facts : null;
}

/** Downloads of all projects together, rounded down to full hundreds. */
export function totalDownloads(): number {
  const sum = Object.values(repos).reduce((total, stats) => total + (stats.downloads ?? 0), 0);
  return Math.floor(sum / 100) * 100;
}

// ---- the version number, live ----
//
// The numbers above are as old as the last build. A release published since then would be
// missing, so the visitor's browser asks GitHub for the latest release of the project on
// screen. The answer is kept for a while, which keeps the site far below GitHub's limit of
// 60 questions an hour per visitor.

/** How long an answer from GitHub is good for. A failed question is not repeated sooner either. */
const MAX_AGE = 15 * 60 * 1000;
const CACHE_KEY = 'releases';

/** What the browser remembers per repository: the tag, and when GitHub was last asked. */
type ReleaseCache = Record<string, { tag: string | null; at: number }>;

/** Release tags that GitHub gave this visitor; they win over the tags of the build. */
const liveReleases = signal<Record<string, string>>({});

/**
 * Brings the release shown for a repository up to date. Call it in the browser only, once
 * the page has rendered (`afterRenderEffect`), so the prerendered page is taken over as it is.
 *
 * Repositories without a release at build time are not asked: GitHub answers those with an
 * error, and their first release arrives with the next build.
 */
export async function refreshRelease(repoUrl: string | undefined): Promise<void> {
  const slug = slugOf(repoUrl);
  if (!slug || !repos[slug]?.release) return;

  const cache = readCache();
  const known = cache[slug];
  if (known && Date.now() - known.at < MAX_AGE) {
    show(slug, known.tag);
    return;
  }
  // Noted before the answer is in, so a second call does not ask again meanwhile.
  writeCache({ ...cache, [slug]: { tag: null, at: Date.now() } });

  try {
    const response = await fetch(`https://api.github.com/repos/${slug}/releases/latest`);
    if (!response.ok) return; // GitHub's hourly limit, most likely: the build's tag stays
    const tag: unknown = (await response.json()).tag_name;
    if (typeof tag !== 'string') return;
    show(slug, tag);
    writeCache({ ...readCache(), [slug]: { tag, at: Date.now() } });
  } catch {
    // offline, or the request was blocked: the build's tag stays
  }
}

function show(slug: string, tag: string | null): void {
  if (tag && liveReleases()[slug] !== tag)
    liveReleases.update((tags) => ({ ...tags, [slug]: tag }));
}

function slugOf(repoUrl: string | undefined): string | undefined {
  return repoUrl?.replace('https://github.com/', '');
}

function readCache(): ReleaseCache {
  try {
    return JSON.parse(store.get(CACHE_KEY) ?? '{}') as ReleaseCache;
  } catch {
    return {};
  }
}

function writeCache(cache: ReleaseCache): void {
  store.set(CACHE_KEY, JSON.stringify(cache));
}
