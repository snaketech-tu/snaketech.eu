// Draws the share cards: the pictures that chats and social networks show next to a link.
//
//   public/share/home.jpg          every page that is not a project page
//   public/share/<lang>/<id>.jpg   one per project and language
//
// The cards are built from the site's own fonts, logo and shapes and from the project list in
// src/app/core/projects.ts. The deploy workflow runs this before every build, so a new or
// changed project gets its card without anyone doing anything. The pictures in the repository
// are what a local build uses; to refresh them by hand:
//
//   npm install --no-save playwright-core   # once; it is not a dependency of the site
//   node tools/make-share-cards.mjs
//
// It draws with Playwright's own Chromium when there is one, otherwise with the Chrome that
// is installed on the machine. The build stops with a hint when a page has no card (see
// tools/postbuild.mjs).
//
// It also writes src/app/core/share-cards.json with a fingerprint of every card. The pages
// put it into the card's address (?v=...), so chats and browsers fetch a changed card anew
// instead of showing the old one from their cache.
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const file = (path) => pathToFileURL(join(root, path)).href;

/** Playwright, whichever package is there: the full one or the one without browsers. */
function playwright() {
  const require = createRequire(import.meta.url);
  for (const name of ['playwright', 'playwright-core']) {
    try {
      return require(name);
    } catch {
      // try the next one
    }
  }
  throw new Error('Playwright is missing. Run: npm install --no-save playwright-core');
}
const { chromium } = playwright();

// The project list is TypeScript: bundle it with the texts into one module and load that.
const bundle = await build({
  stdin: {
    contents: `export { PROJECTS, windowTitle } from './src/app/core/projects';
               export { TEXTS } from './src/app/core/texts';
               export { SITE } from './src/app/core/site';`,
    resolveDir: root,
    loader: 'ts',
  },
  bundle: true,
  format: 'esm',
  write: false,
  logLevel: 'silent',
});
const { PROJECTS, TEXTS, SITE, windowTitle } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString('base64')}`
);

const WIDTH = 1200;
const HEIGHT = 630;
const AZURE = '#2fa8ff';
const host = new URL(SITE.url).hostname;

const logo = (size) =>
  `<img class="logo" src="${file('public/favicon.svg')}" width="${size}" height="${size}" alt="">`;

const escape = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const css = `
@font-face{font-family:'Wordmark';font-weight:900;src:url('${file('src/styles/fonts/wordmark.woff2')}') format('woff2')}
@font-face{font-family:'Saira';font-weight:100 900;src:url('${file('node_modules/@fontsource-variable/saira/files/saira-latin-wght-normal.woff2')}') format('woff2-variations')}
@font-face{font-family:'Saira Condensed';font-weight:600;src:url('${file('node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-600-normal.woff2')}') format('woff2')}
@font-face{font-family:'Saira Condensed';font-weight:700;src:url('${file('node_modules/@fontsource/saira-condensed/files/saira-condensed-latin-700-normal.woff2')}') format('woff2')}
@font-face{font-family:'Inter';font-weight:100 900;src:url('${file('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2')}') format('woff2-variations')}
*{box-sizing:border-box;margin:0}
html,body{width:${WIDTH}px;height:${HEIGHT}px;overflow:hidden}
body{position:relative;font-family:'Inter';color:var(--fg);
  --az:${AZURE};--az-text:#0767c7;--fg:#0b0c10;--muted:#4d525c;--slab:rgba(255,255,255,.7);
  --line:rgba(0,0,0,.26);--faint:rgba(0,0,0,.07);--dot:rgba(0,0,0,.22);--chip:rgba(0,0,0,.07);
  background:linear-gradient(135deg,#f7f8fa,#eceef1)}
svg.bg{position:absolute;inset:0}
.wm{font:900 90px/1 'Wordmark';letter-spacing:-.03em;white-space:nowrap;color:var(--fg)}
.wm i{font-style:normal;color:var(--az)}
.lb{font:600 17px/1 'Saira Condensed';letter-spacing:.24em;text-transform:uppercase;color:var(--muted);white-space:nowrap}
.tiny{position:absolute;left:44px;top:40px;font:600 12px/1 'Saira Condensed';letter-spacing:.24em;text-transform:uppercase;color:var(--muted);opacity:.85}
.logo{display:block}
.centre{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:34px;padding-top:6px}
.text{position:absolute;left:64px}
.name{display:inline-block;font:800 86px/1 'Saira';letter-spacing:-.01em;white-space:nowrap}
.tagline{font:500 29px/1.35 'Inter';color:var(--muted);margin-top:18px;text-wrap:balance}
.chips{display:flex;gap:10px;margin-top:28px}
.chips span{font:700 15px/1 'Saira Condensed';letter-spacing:.18em;text-transform:uppercase;padding:9px 16px;background:var(--chip);transform:skewX(-14deg)}
.chips span span{display:inline-block;padding:0;background:none;transform:skewX(14deg)}
.brand{position:absolute;left:64px;bottom:44px;display:flex;align-items:center;gap:14px}
.window{position:absolute;left:626px;top:150px;width:640px;border-radius:12px;overflow:hidden;background:#0b0c0f;
  box-shadow:0 0 0 1px rgba(0,0,0,.5),0 44px 70px -30px rgba(0,0,0,.55),0 18px 30px -18px rgba(0,0,0,.35)}
.window .bar{height:36px;background:#15181e;border-bottom:1px solid rgba(255,255,255,.07);display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:0 14px}
.window .dots{display:flex;gap:7px}.window .dots i{width:10px;height:10px;border-radius:50%;background:#343945}.window .dots i:first-child{background:var(--az)}
.window .title{font:500 12px 'Inter';color:#a3a8b3;padding:3px 16px;border-radius:6px;background:rgba(255,255,255,.05)}
.window img{display:block;width:100%;height:440px;object-fit:cover;object-position:left top}
.onPedestal{position:absolute;left:900px;top:338px;transform:translate(-50%,-50%)}
`;

// --- the shapes of the site, drawn as SVG ------------------------------------------------
const defs = `<defs>
  <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="var(--dot)"/></pattern>
  <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="3" height="9" fill="var(--az)"/></pattern>
  <pattern id="hatch2" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-62)"><rect width="2" height="9" fill="var(--line)"/></pattern>
</defs>`;
const cross = (x, y, s = 9) =>
  `<path d="M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}" stroke="var(--line)" stroke-width="1.2"/>`;
const corner = `<path d="M1076 540H1114V578Z" fill="none" stroke="var(--line)" stroke-width="1.2"/><path d="M1128 540H1180V592Z" fill="var(--az)"/>`;
/** A large outlined word in the background. */
const ghost = (word, x, y, size) =>
  `<text x="${x}" y="${y}" text-anchor="end" font-family="Wordmark" font-weight="900" font-size="${size}" letter-spacing="-4" fill="none" stroke="var(--faint)" stroke-width="1.6">${escape(word)}</text>`;
/** The diamond with rings that the cat stands on, here for a project without a screenshot. */
const pedestal = (cx, cy, r) => `
  <circle cx="${cx}" cy="${cy}" r="${r * 1.34}" fill="none" stroke="var(--dot)" stroke-width="1.4" stroke-dasharray="1 9" stroke-linecap="round"/>
  <path d="M${cx - r * 1.12} ${cy - r * 0.38}A${r * 1.18} ${r * 1.18} 0 0 1 ${cx - r * 0.42} ${cy - r * 1.1}" fill="none" stroke="var(--az)" stroke-width="2"/>
  <path d="M${cx + r * 0.5} ${cy - r * 1.07}A${r * 1.18} ${r * 1.18} 0 0 1 ${cx + r * 1.15} ${cy - r * 0.25}" fill="none" stroke="var(--az)" stroke-width="2"/>
  <path d="M${cx + r * 1.02} ${cy + r * 0.6}A${r * 1.18} ${r * 1.18} 0 0 1 ${cx + r * 0.3} ${cy + r * 1.14}" fill="none" stroke="var(--az)" stroke-width="2"/>
  <path d="M${cx - r * 0.2} ${cy + r * 1.16}A${r * 1.18} ${r * 1.18} 0 0 1 ${cx - r} ${cy + r * 0.62}" fill="none" stroke="var(--az)" stroke-width="2"/>
  <path d="M${cx} ${cy - r * 1.22}L${cx + r * 1.22} ${cy}L${cx} ${cy + r * 1.22}L${cx - r * 1.22} ${cy}Z" fill="none" stroke="var(--line)" stroke-width="1.2"/>
  <path d="M${cx + r * 0.12} ${cy - r * 0.76}L${cx + r} ${cy + r * 0.12}L${cx + r * 0.12} ${cy + r}L${cx - r * 0.76} ${cy + r * 0.12}Z" fill="var(--az)"/>
  <path d="M${cx} ${cy - r * 0.88}L${cx + r * 0.88} ${cy}L${cx} ${cy + r * 0.88}L${cx - r * 0.88} ${cy}Z" fill="#fff" stroke="var(--line)" stroke-width="1"/>
  <path d="M${cx - r * 1.3 - 16} ${cy}l16 -9v18Z M${cx + r * 1.3 + 16} ${cy}l-16 -9v18Z" fill="var(--az)"/>`;

const page = (lang, body) =>
  `<!doctype html><html lang="${lang}"><meta charset="utf-8"><style>${css}</style><body>${body}</body></html>`;

/** Home card: the logo above the name. The name fits a square cut-out from the middle. */
const homeCard = () =>
  page(
    'en',
    `<svg class="bg" viewBox="0 0 ${WIDTH} ${HEIGHT}">${defs}
  <path d="M0 0H250L20 630H0Z" fill="var(--slab)"/><path d="M1010 0H1200V630H780Z" fill="var(--slab)"/>
  ${ghost('SNAKE', 1176, 236, 250)}
  <rect x="48" y="86" width="116" height="84" fill="url(#dots)"/>
  <rect x="930" y="430" width="190" height="14" fill="url(#hatch2)" opacity=".7"/>
  <path d="M600 68L862 330L600 592L338 330Z" fill="none" stroke="var(--faint)" stroke-width="1.4"/>
  <path d="M0 520L150 630H96L0 560Z" fill="var(--az)"/>
  <rect x="42" y="430" width="92" height="46" fill="url(#hatch)" opacity=".8"/>
  ${cross(560, 72)}${cross(1160, 424)}${cross(250, 560)}${corner}
</svg>
<div class="tiny">${host} // Software</div>
<div class="centre">
  ${logo(136)}
  <div class="wm">snake<i>.</i>tech</div>
  <div class="lb">${escape(TEXTS.en.kickerRight)}</div>
</div>`,
  );

/** Text for a card whose hyphenated words stay in one piece: no line ends in "G-". */
const unbroken = (text) => escape(text).replaceAll('-', '\u2011');

/**
 * Project card: icon, name, tagline and a few facts on the left. On the right the first
 * screenshot in a window, or, without one, the icon (or first letter) on the diamond.
 */
function projectCard(project, lang) {
  const t = TEXTS[lang];
  const shot = project.gallery?.[0];
  const facts =
    project.stack ?? (project.webApp ? ['Web App', 'SaaS', 'EU Hosted'] : [t.status[project.status]]);
  const icon = (size, radius) =>
    `<img src="${file(`public/${project.icon}`)}" width="${size}" height="${size}" style="display:block;border-radius:${radius}px">`;
  return page(
    lang,
    `<svg class="bg" viewBox="0 0 ${WIDTH} ${HEIGHT}">${defs}
  <path d="M0 0H210L-20 630H0Z" fill="var(--slab)"/><path d="M760 0H1200V630H530Z" fill="var(--slab)"/>
  ${ghost(project.ghost, 1184, 112, 118)}
  ${
    shot
      ? `<rect x="1040" y="520" width="116" height="68" fill="url(#dots)"/>
  <path d="M706 0H726L546 630H526Z" fill="var(--az)"/><rect x="560" y="560" width="120" height="12" fill="url(#hatch2)" opacity=".7"/>
  <path d="M604 150v-22h22" fill="none" stroke="var(--line)" stroke-width="1.4"/>${cross(590, 520, 8)}`
      : `<rect x="48" y="470" width="116" height="68" fill="url(#dots)"/>
  <path d="M668 0H688L508 630H488Z" fill="var(--az)"/>${pedestal(900, 338, 158)}${corner}${cross(1150, 150, 8)}`
  }
  ${cross(520, 64)}
</svg>
<div class="tiny">${host} // ${escape(t.palProject)}</div>
<div class="text" style="top:${shot ? 150 : 168}px;width:${shot ? 500 : 540}px">
  ${shot && project.icon ? `<div style="margin-bottom:26px">${icon(92, 21)}</div>` : ''}
  <div class="lb" style="font-size:15px;color:var(--az-text);margin-bottom:14px">${shot ? '' : escape(t.palProject)}</div>
  <div class="name" data-max="${shot ? 470 : 540}">${escape(project.name)}</div>
  <div class="tagline" style="max-width:${shot ? 440 : 500}px">${unbroken(project.tagline[lang])}</div>
  <div class="chips">${facts.map((fact) => `<span><span>${escape(fact)}</span></span>`).join('')}</div>
</div>
<div class="brand">${logo(42)}<span class="wm" style="font-size:27px">snake<i>.</i>tech</span></div>
${
  shot
    ? `<div class="window"><div class="bar"><span class="dots"><i></i><i></i><i></i></span><span class="title">${escape(windowTitle(project))}</span><span></span></div>
  <img src="${file(`public/${shot.src}`)}"></div>`
    : `<div class="onPedestal">${project.icon ? icon(150, 34) : `<div style="font:800 150px/1 'Saira'">${escape(project.name[0])}</div>`}</div>`
}`,
  );
}

const cards = [['home', homeCard()]];
for (const lang of Object.keys(TEXTS))
  for (const project of PROJECTS) cards.push([`${lang}/${project.id}`, projectCard(project, lang)]);

const out = join(root, 'public/share');
const work = await mkdtemp(join(tmpdir(), 'share-cards-'));
const browser = await chromium
  .launch()
  .catch(() => chromium.launch({ channel: 'chrome' }))
  .catch(() => chromium.launch({ channel: 'msedge' }));
const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
/** Address of each card below public/ and the fingerprint of its picture. */
const versions = {};
try {
  for (const [name, html] of cards) {
    // from a file, so the page may load the fonts and pictures from disk
    const source = join(work, `${name.replace('/', '-')}.html`);
    await writeFile(source, html);
    await tab.goto(pathToFileURL(source).href, { waitUntil: 'load' });
    await tab.evaluate(async () => {
      await document.fonts.ready;
      // a long project name is set smaller until it fits its column
      const name = document.querySelector('.name');
      if (!name) return;
      let size = 86;
      while (name.offsetWidth > Number(name.dataset.max) && size > 40)
        name.style.fontSize = `${(size -= 2)}px`;
    });
    const target = join(out, `${name}.jpg`);
    await mkdir(join(target, '..'), { recursive: true });
    await tab.screenshot({ path: target, type: 'jpeg', quality: 90 });
    const fingerprint = createHash('sha256')
      .update(await readFile(target))
      .digest('hex');
    versions[`share/${name}.jpg`] = fingerprint.slice(0, 8);
  }
} finally {
  await browser.close();
  await rm(work, { recursive: true, force: true });
}
await writeFile(
  join(root, 'src/app/core/share-cards.json'),
  `${JSON.stringify(versions, null, 2)}\n`,
);
console.log(`share cards: wrote ${cards.length} pictures to public/share`);
