// Runs after `ng build`.
// 1. GitHub Pages serves 404.html for unknown paths. Give it the client-side app shell,
//    so the Angular router can show the "not found" page.
// 2. Write sitemap.xml and robots.txt from the list of prerendered routes.
// 3. Replace the pages of the old German addresses with redirect pages that also tell
//    search engines where the page lives now.
// 4. Give the preload links of each page's script a low priority, so they never hold up
//    the first paint.
import { execFileSync } from 'node:child_process';
import { access, readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://snaketech.eu';
const dist = new URL('../dist/snaketech/', import.meta.url);
const browser = new URL('browser/', dist);

// old German addresses and where they point now (see OLD_SEGMENTS in src/app/core/paths.ts)
const MOVED = { projekte: 'projects', impressum: 'legal-notice', datenschutz: 'privacy' };
const moved = new RegExp(`^/(${Object.keys(MOVED).join('|')})(?=/|$)`);

const slash = (path) => (path.endsWith('/') ? path : `${path}/`);

/** Day of the last commit, so the sitemap only reports a change when there was one. */
function lastChange() {
  try {
    return execFileSync('git', ['log', '-1', '--format=%cs'], { encoding: 'utf8' }).trim();
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

try {
  const shellFile = new URL('index.csr.html', browser);
  await access(shellFile);
  const shell = await readFile(shellFile, 'utf8');
  // an unknown address is never something for a search result
  await writeFile(
    new URL('404.html', browser),
    shell.replace('</title>', '</title>\n    <meta name="robots" content="noindex">'),
  );

  const { routes } = JSON.parse(await readFile(new URL('prerendered-routes.json', dist), 'utf8'));
  const all = Object.keys(routes).sort();
  const pages = all.filter((path) => !moved.test(path));
  const redirects = all.filter((path) => moved.test(path));

  // Sitemap: every page with its last change and its two language versions.
  const german = (path) => path.replace(/^\/en(?=\/|$)/, '') || '/';
  const english = (path) => (german(path) === '/' ? '/en' : `/en${german(path)}`);
  const day = lastChange();
  const urls = pages.map((path) =>
    [
      '  <url>',
      `    <loc>${SITE}${slash(path)}</loc>`,
      `    <lastmod>${day}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="de" href="${SITE}${slash(german(path))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${slash(english(path))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${slash(german(path))}"/>`,
      '  </url>',
    ].join('\n'),
  );
  await writeFile(
    new URL('sitemap.xml', browser),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
  );
  await writeFile(
    new URL('robots.txt', browser),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  );

  // The build adds <link rel="modulepreload"> for the script of each page. Fetching it early
  // is right, but text and layout come first: the page is already readable without it.
  for (const path of pages) {
    const file = new URL(`.${slash(path)}index.html`, browser);
    const html = await readFile(file, 'utf8');
    await writeFile(
      file,
      html.replaceAll(
        '<link rel="modulepreload" href',
        '<link rel="modulepreload" fetchpriority="low" href',
      ),
    );
  }

  // Redirect pages. The base path is "/" on the custom domain and "/<repo>/" on github.io.
  const base = (shell.match(/<base href="([^"]*)"/)?.[1] ?? '/').replace(/\/$/, '');
  for (const path of redirects) {
    const target = slash(path.replace(moved, (_, old) => `/${MOVED[old]}`));
    await writeFile(
      new URL(`.${path}/index.html`, browser),
      `<!doctype html>
<html lang="de">
  <head>
    <meta charset="utf-8">
    <title>snake.tech</title>
    <link rel="canonical" href="${SITE}${target}">
    <meta http-equiv="refresh" content="0; url=${base}${target}">
  </head>
  <body>
    <a href="${base}${target}">${SITE}${target}</a>
  </body>
</html>
`,
    );
  }

  console.log(
    `postbuild: wrote 404.html, robots.txt, sitemap.xml with ${pages.length} pages and ${redirects.length} redirect pages`,
  );
} catch (error) {
  console.error(`postbuild failed: ${error.message}`);
  process.exit(1);
}
