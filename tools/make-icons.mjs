// Renders public/favicon.svg to the PNG icons that phones and home screens ask for:
// apple-touch-icon.png, icon-192.png and icon-512.png. Run it when the logo changes:
//
//   npx --yes -p playwright node tools/make-icons.mjs
//
// Playwright is not a dependency of the site; it is only used here to draw the SVG.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const publicDir = new URL('../public/', import.meta.url);
const svg = await readFile(new URL('favicon.svg', publicDir), 'utf8');

// name, size in pixels, margin around the logo as a share of the size
const ICONS = [
  ['apple-touch-icon.png', 180, 0.14],
  ['icon-192.png', 192, 0.1],
  ['icon-512.png', 512, 0.1],
];

const browser = await chromium.launch();
for (const [name, size, margin] of ICONS) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const inner = Math.round(size * (1 - 2 * margin));
  await page.setContent(
    `<body style="margin:0;width:${size}px;height:${size}px;background:#f2f3f5;display:grid;place-items:center">
       ${svg.replace('<svg', `<svg width="${inner}" height="${inner}"`)}
     </body>`,
  );
  await page.screenshot({ path: fileURLToPath(new URL(name, publicDir)) });
  await page.close();
}
await browser.close();
