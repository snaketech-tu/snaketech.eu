// Runs after `ng build`.
// 1. GitHub Pages serves 404.html for unknown paths. Give it the client-side app shell,
//    so the Angular router can show the "not found" page.
// 2. Write sitemap.xml and robots.txt from the list of prerendered routes.
// 3. Replace the pages of former addresses (the redirects in src/app/app.routes.ts) with
//    redirect pages that also tell search engines where the page lives now.
// 4. Give the preload links of each page's script a low priority, so they never hold up
//    the first paint, and check that the share card each page names exists.
// 5. Check what a search result is made of: every page needs a title and a description of
//    the right length that no other page uses, its own address as canonical and one <h1>.
import { execFileSync } from 'node:child_process';
import { access, readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://snaketech.eu';
const dist = new URL('../dist/snaketech/', import.meta.url);
const browser = new URL('browser/', dist);

// The same limits as in src/app/core/seo.ts: a search result shows about this much.
const TITLE_LENGTH = 60;
const DESCRIPTION_LENGTH = { least: 110, most: 160 };
const NOINDEX = '<meta name="robots" content="noindex">';

const slash = (path) => (path.endsWith('/') ? path : `${path}/`);
const fileOf = (path) => new URL(`.${slash(path)}index.html`, browser);

/**
 * Where a prerendered page sends its visitor on, if it is the small page the build writes
 * for a redirect in src/app/app.routes.ts (a former address); undefined for a real page.
 * It also knows the redirect pages written below, so this script can run twice.
 */
const redirectTarget = (html) =>
  html.match(/<meta http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** Text of an attribute or element as a reader sees it. */
const decode = (text) =>
  text.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (entity, name) => {
    if (name[0] !== '#') return ENTITIES[name.toLowerCase()] ?? entity;
    const hex = name[1].toLowerCase() === 'x';
    return String.fromCodePoint(parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10));
  });

/** What is wrong with a page as a search result; an empty list if nothing is. */
function searchResultFaults(path, html) {
  const title = decode(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const headings = html.match(/<h1[\s>]/g)?.length ?? 0;
  const faults = [];
  if (!title) faults.push('has no title');
  else if (title.length > TITLE_LENGTH)
    faults.push(`title has ${title.length} characters, at most ${TITLE_LENGTH} fit: "${title}"`);
  if (description.length < DESCRIPTION_LENGTH.least || description.length > DESCRIPTION_LENGTH.most)
    faults.push(
      `description has ${description.length} characters, it needs ${DESCRIPTION_LENGTH.least} to ${DESCRIPTION_LENGTH.most}: "${description}"`,
    );
  if (canonical !== `${SITE}${slash(path)}`)
    faults.push(`canonical is ${canonical ?? 'missing'}, expected ${SITE}${slash(path)}`);
  if (headings !== 1) faults.push(`has ${headings} <h1> headings, it needs exactly one`);
  return { title, description, faults: faults.map((fault) => `${path}: ${fault}`) };
}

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
  const built = await readFile(shellFile, 'utf8');
  // Neither an unknown address nor the bare app shell, which GitHub Pages also serves under
  // its own name, is something for a search result. (The check lets this script run twice.)
  const shell = built.includes(NOINDEX)
    ? built
    : built.replace('</title>', `</title>\n    ${NOINDEX}`);
  await writeFile(shellFile, shell);
  await writeFile(new URL('404.html', browser), shell);

  // The base path is "/" on the custom domain and "/<repo>/" on github.io.
  const base = (shell.match(/<base href="([^"]*)"/)?.[1] ?? '/').replace(/\/$/, '');

  const { routes } = JSON.parse(await readFile(new URL('prerendered-routes.json', dist), 'utf8'));
  const all = Object.keys(routes).sort();
  const htmlOf = new Map(
    await Promise.all(all.map(async (path) => [path, await readFile(fileOf(path), 'utf8')])),
  );
  // former addresses and where each one leads now, as a path like those in `all`:
  // without the base and without a slash at the end
  const redirects = new Map(
    all.flatMap((path) => {
      const to = redirectTarget(htmlOf.get(path));
      if (!to) return [];
      const local = to.startsWith(`${base}/`) ? to.slice(base.length) : to;
      return [[path, local.replace(/(.)\/$/, '$1')]];
    }),
  );
  const pages = all.filter((path) => !redirects.has(path));

  // Sitemap: every page with its last change and its two language versions.
  const english = (path) => path.replace(/^\/de(?=\/|$)/, '') || '/';
  const german = (path) => (english(path) === '/' ? '/de' : `/de${english(path)}`);
  const day = lastChange();
  const urls = pages.map((path) =>
    [
      '  <url>',
      `    <loc>${SITE}${slash(path)}</loc>`,
      `    <lastmod>${day}</lastmod>`,
      `    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${slash(english(path))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="de" href="${SITE}${slash(german(path))}"/>`,
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${slash(english(path))}"/>`,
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

  // What a search result shows has to fit and must not repeat on another page.
  const faults = [];
  const seen = { title: new Map(), description: new Map() };
  for (const path of pages) {
    const result = searchResultFaults(path, htmlOf.get(path));
    faults.push(...result.faults);
    for (const part of ['title', 'description']) {
      const first = seen[part].get(result[part]);
      if (first) faults.push(`${path}: same ${part} as ${first}: "${result[part]}"`);
      else seen[part].set(result[part], path);
    }
  }
  if (faults.length) {
    throw new Error(`not fit for a search result:\n  ${faults.join('\n  ')}`);
  }

  // The build adds <link rel="modulepreload"> for the script of each page. Fetching it early
  // is right, but text and layout come first: the page is already readable without it.
  for (const path of pages) {
    const html = htmlOf.get(path);
    // every page names its share card; a new project needs one drawn first
    // (without the fingerprint that follows the file name)
    const card = html.match(/property="og:image" content="([^"?]+)/)?.[1]?.replace(`${SITE}/`, '');
    if (card) {
      await access(new URL(card, browser)).catch(() => {
        throw new Error(`${path} has no share card (${card}). Run tools/make-share-cards.mjs.`);
      });
    }
    // every picture a page shows has to exist, e.g. the icon and screenshots of a new project
    const pictures = [...html.matchAll(/<(?:img|source)\b[^>]*>/g)]
      .flatMap(([tag]) => [...tag.matchAll(/\s(?:src|srcset)="([^"]+)"/g)])
      .flatMap((match) => match[1].split(',').map((entry) => entry.trim().split(/\s+/)[0]))
      .filter((src) => src && !/^(?:[a-z]+:|\/\/|#)/i.test(src));
    for (const src of new Set(pictures)) {
      const local = src.startsWith('/') ? src.slice(base.length + 1) : src;
      await access(new URL(local, browser)).catch(() => {
        throw new Error(`${path} shows a picture that does not exist: ${src}`);
      });
    }
    await writeFile(
      fileOf(path),
      html.replaceAll(
        '<link rel="modulepreload" href',
        '<link rel="modulepreload" fetchpriority="low" href',
      ),
    );
  }

  // Redirect pages, with the same base path.
  for (const path of redirects.keys()) {
    // a former address can lead to another former address: go on to the page itself
    let target = redirects.get(path);
    while (redirects.has(target)) target = redirects.get(target);
    const to = slash(target);
    await writeFile(
      fileOf(path),
      `<!doctype html>
<html lang="${to.startsWith('/de/') ? 'de' : 'en'}">
  <head>
    <meta charset="utf-8">
    <title>snake.tech</title>
    <link rel="canonical" href="${SITE}${to}">
    <meta http-equiv="refresh" content="0; url=${base}${to}">
  </head>
  <body>
    <a href="${base}${to}">${SITE}${to}</a>
  </body>
</html>
`,
    );
  }

  console.log(
    `postbuild: wrote 404.html, robots.txt, sitemap.xml with ${pages.length} pages and ${redirects.size} redirect pages`,
  );
} catch (error) {
  console.error(`postbuild failed: ${error.message}`);
  process.exit(1);
}
