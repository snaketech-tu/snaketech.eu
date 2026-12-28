// Refreshes src/app/core/stats.json with public GitHub numbers (stars, latest release and its
// files, downloads) for every repository linked in src/app/core/projects.ts. Runs in the deploy workflow before
// the build, so the pages carry the numbers themselves. If a request fails, the saved numbers
// are kept. The latest release is also asked from the browser (src/app/core/stats.ts).
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

// Which files of a release to link is decided in one place, for this script and the site.
const bundle = await build({
  entryPoints: [fileURLToPath(new URL('../src/app/core/release-files.ts', import.meta.url))],
  format: 'esm',
  write: false,
  logLevel: 'silent',
});
const { pickFiles } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`
);

const projectsFile = new URL('../src/app/core/projects.ts', import.meta.url);
const statsFile = new URL('../src/app/core/stats.json', import.meta.url);

const source = await readFile(projectsFile, 'utf8');
const slugs = [...source.matchAll(/repo:\s*'https:\/\/github\.com\/([^'/]+\/[^'/]+)'/g)].map(
  (m) => m[1],
);
const stats = JSON.parse(await readFile(statsFile, 'utf8'));

const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'snaketech-build' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function get(path) {
  const response = await fetch(`https://api.github.com${path}`, { headers });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

let refreshed = 0;
for (const slug of slugs) {
  try {
    const repo = await get(`/repos/${slug}`);
    const releases = (await get(`/repos/${slug}/releases?per_page=100`)).filter((r) => !r.draft);
    const latest = releases.find((r) => !r.prerelease) ?? releases[0];
    stats.repos[slug] = {
      stars: repo.stargazers_count,
      release: latest?.tag_name ?? null,
      downloads: releases.reduce(
        (sum, r) => sum + r.assets.reduce((n, a) => n + a.download_count, 0),
        0,
      ),
      files: pickFiles(latest?.assets ?? []),
    };
    refreshed++;
  } catch (error) {
    console.warn(`fetch-stats: keeping saved numbers for ${slug} (${error.message})`);
  }
}

if (refreshed > 0) {
  stats.updated = new Date().toISOString().slice(0, 10);
  await writeFile(statsFile, JSON.stringify(stats, null, 2) + '\n');
}
console.log(`fetch-stats: refreshed ${refreshed} of ${slugs.length} repositories`);
