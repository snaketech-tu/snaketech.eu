// Runs after `ng build`.
// 1. GitHub Pages serves 404.html for unknown paths. Give it the client-side app shell,
//    so the Angular router can show the "not found" page.
// 2. Write sitemap.xml and robots.txt from the list of prerendered routes.
import { access, copyFile, readFile, writeFile } from 'node:fs/promises';

const SITE = 'https://snaketech.eu';
const dist = new URL('../dist/snaketech/', import.meta.url);
const browser = new URL('browser/', dist);

try {
  const shell = new URL('index.csr.html', browser);
  await access(shell);
  await copyFile(shell, new URL('404.html', browser));

  const { routes } = JSON.parse(await readFile(new URL('prerendered-routes.json', dist), 'utf8'));
  // old German addresses only hold a redirect page; they do not belong in the sitemap
  const redirects = /^\/(projekte|impressum|datenschutz)(\/|$)/;
  const paths = Object.keys(routes)
    .filter((path) => !redirects.test(path))
    .sort();
  const today = new Date().toISOString().slice(0, 10);
  const urls = paths.map(
    (path) =>
      `  <url><loc>${SITE}${path.endsWith('/') ? path : path + '/'}</loc><lastmod>${today}</lastmod></url>`,
  );
  await writeFile(
    new URL('sitemap.xml', browser),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  );
  await writeFile(
    new URL('robots.txt', browser),
    `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
  );

  console.log(`postbuild: wrote 404.html, robots.txt and sitemap.xml with ${paths.length} pages`);
} catch (error) {
  console.error(`postbuild failed: ${error.message}`);
  process.exit(1);
}
