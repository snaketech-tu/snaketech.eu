# snaketech.eu

Website of **snake.tech**, served by GitHub Pages at [snaketech.eu](https://snaketech.eu).

Built with [Angular](https://angular.dev) and [Bootstrap](https://getbootstrap.com). Both languages are prerendered to static HTML at build time: English at `/`, German at `/de`. The paths are English in both languages, for example `/projects/kubri` and `/de/projects/kubri`. Former addresses (`/en/…` from when English was the second language, and the German words `/projekte/…`, `/impressum`, `/datenschutz`) redirect to the current ones.

## Develop

```bash
npm install
npm start        # dev server at http://localhost:4200
npm run build    # static site in dist/snaketech/browser
npm run lint     # ESLint for TypeScript and templates
```

Node 22 or newer.

## Where things are

| What                                             | Where                                                   |
| ------------------------------------------------ | ------------------------------------------------------- |
| Projects shown on the home page                  | `src/app/core/projects.ts`                              |
| Hand-written FAQ of a project (optional)         | `src/app/core/faq.ts`                                   |
| All texts, German and English                    | `src/app/core/texts.ts`                                 |
| Contact links and e-mail                         | `src/app/core/site.ts`                                  |
| Owner name and address (legal pages only)        | `src/app/pages/legal/legal-texts.ts`                    |
| Project screenshots                              | `public/projects/`                                      |
| Colours and fonts                                | `src/styles/_tokens.scss`, `src/styles/_bootstrap.scss` |
| Font files and their stand-ins                   | `src/styles/_fonts.scss`, `src/index.html`              |
| Titles, descriptions and data for search engines | `src/app/core/seo.ts`                                   |
| The cat                                          | `src/app/shared/pixel-cat.ts`                           |
| Background shapes of the project pages           | `src/app/shared/backdrop.ts`                            |

A project without a screenshot shows animated placeholder art. Its app icon is named in the entry's `icon`; without one, its card on the home page shows the first letter of the name. `tagline` is the few words shown after the name in the browser title and in search results. Name and tagline together should stay under 60 characters, which is about what a search result shows; the build says so when they do not. `download` is the page of the latest release and adds a Download button; when the release has apps for Windows, macOS or Linux, the page also links those files directly (`src/app/core/release-files.ts` picks them). `spotlight` gives a tool a larger card with a picture on the home page. How to add a project is described below.

The accent colour is set twice: `$primary` in `src/styles/_bootstrap.scss` for CSS, and `AZURE` in `src/app/core/theme.ts` for canvas drawing.

## Add a project

Add one entry to the list in `src/app/core/projects.ts`. Needed are `id`, `name`, `status`, `kind`, `tagline` and `description`; everything else is optional. Pictures (icon, screenshots) go into `public/projects/<id>/`.

Everything else follows from that entry:

- its page in English and German, with the next and previous links, and a link from the "More projects" list on every other project page
- its card on the home page, its place in the command palette and in the sitemap
- title, description and structured data for search engines
- questions and answers at the bottom of its page, written from the entry (what it is, where to get it, whether the code is public, what it is built with). To write your own instead, add them under the project's id in `src/app/core/faq.ts`.
- its share card in both languages, drawn on every deploy
- stars, release, downloads and direct links to the files, when the entry has a `repo`

The build stops with a clear message when an entry names a picture that does not exist, or when its title or description does not fit a search result.

To rename a project, change its `id` and list the old one in `formerIds`. The old addresses then lead on to the new page. Own questions in `faq.ts` and the picture folder are named by the id and move with it.

## Extras

- **Dark design**: the site follows the system setting for light or dark, also when it changes while the page is open. The switch in the menu overrides it, and that choice is kept in the browser; switching back to what the system says makes the site follow the system again (`src/app/core/appearance.ts`, and a small script in `src/index.html` that applies the design before the first paint).
- **Command palette**: `Ctrl+K` (or `⌘K`) searches sections, projects and actions. Commands are listed in `src/app/layout/palette/palette.ts`.
- **The cat** is pixel art drawn on a canvas. It watches the mouse, can be petted, remembers how often and gets a top hat after 50 pets (`HAT_AT` in `src/app/core/cat-state.ts`).
- **404 page**: a small game with the cat, `src/app/pages/not-found/cat-game.ts`.
- **Languages**: English is the default. Every visitor stays on the address they opened, whatever the browser language; the `EN | DE` switch leads to the same page in the other language. Former addresses (`/en/…` and the old German words like `/projekte/…`) redirect to where the page lives now.
- **Keeping the place** (`src/app/core/place.ts`): a reload, coming back from another site, a language switch and the way back from a project all end where the visitor was reading. Nothing is stored for it; the browser's own memory of scroll positions does the work across page loads.
- **Window frames** around project screenshots: `src/app/shared/window-frame.ts`.
- **Picture viewer**: a click on a screenshot opens it full screen (`src/app/shared/lightbox.ts`). The picture grows out of its thumbnail and returns to it, and the arrow keys step through the others. Each picture lies on its small version, so it is there at once and sharpens when the full size has arrived. The movements are view transitions; their styles are in `src/styles/_base.scss`.
- **Background shapes**: slanted slabs, an outlined word and small shapes fade in and out behind the home page and the project pages. A shape fades when it has the class `breathe` (`src/styles/_base.scss`), with its own rhythm in `--t` and `--d`. The turning rings (`spin`) are whole elements and not parts inside an SVG, which would make the browser lay the page out again on every frame. Nothing moves for visitors who asked for reduced motion.
- **Click feedback**: whatever is pressed sinks a little, stays down while the mouse button is held and springs back on release; the azure main buttons are also crossed by a light bar. Taps and key presses play the same movement once. One place for the whole site: `src/app/core/press.ts` (the list of elements that react is at the top; a new kind of button-like link has to be added there). Nothing moves for visitors who asked for reduced motion.

### Game-menu feel

The site is meant to feel like the menu of a game. What does that, and where:

- **Project cards** slide in as they come into view, row by row, each lit up along its edge as it lands. `src/app/pages/home/home.ts` shows every part marked with `data-reveal` this way; what is reached by a jump, a reload or the keyboard is simply there. The card under the mouse or keyboard is locked on by a frame that jumps from card to card, the counter above the grid shows its number and the big word in the background changes to its name (`src/app/pages/home/projects/`). On phones a bar at the top of the screen shows number and name of the card in the middle of the screen.
- **Changing screens**: a slanted azure bar sweeps across and uncovers the new screen, left to right going deeper (home → project) and right to left going back. On the way into a project, its icon and name fly from the card into the page header. `src/app/core/screen.ts` starts both, `src/styles/_base.scss` has their styles. The first visit of a section also unscrambles its small label (`src/app/core/decode.ts`).
- **Start screen**: the hero names three projects and the downloads of all of them together (from `src/app/core/stats.json`, rounded down to full hundreds). It builds up piece by piece when the site opens, and a light drop runs down the Scroll line, which leads to the projects. A project page builds up the same way, header first and picture last.
- **Keys** (`src/app/core/keys.ts`): `1`–`4` jump to the sections and take the keyboard focus along, `Esc` goes back from a project page to its card, the arrow keys start at a card on screen and move through the project cards (and `Home`/`End` to the first and last) and `Enter` opens one. Small keycaps next to the things they do show the keys to anyone with a mouse. The command palette can turn `1`–`4` off, for visitors whose speech input or hands set off single keys by accident; that choice is kept in the browser.
- **Sounds**: short tones for pointing at and pressing things, a whoosh on a screen change and a chirp for the cat. All are made in the browser with Web Audio, no sound files. They are off until switched on with the speaker in the menu or in the command palette; that choice is kept in the browser (`src/app/core/sound.ts`). Something inside an element with `data-quiet` plays no select sound.
- **Menu**: the highlight glides to the section in view instead of jumping.
- **About**: the particle cloud spins faster and turns more azure while the mouse is on the tech list.

Nothing moves for visitors who asked for reduced motion; screen changes are then instant.

## Speed and search engines

- **Bootstrap is cut down** to what the site uses (`src/styles/_bootstrap.scss`). A Bootstrap class that does nothing is probably not in the lists there yet.
- **Fonts**: only the Latin files are bundled. Until a web font has loaded, a system font fitted to its size stands in, so the text does not jump (`src/index.html`; numbers from `python3 tools/font-fallbacks.py`, to be run again when a font or its weight changes).
- **Each page loads only its own script.** The routes in `src/app/app.routes.ts` load their page on demand; the others follow in the background.
- **Links end with a slash**, because GitHub Pages serves every page as a folder and would otherwise redirect each click.
- **Head tags** per page come from `src/app/core/seo.ts`: title, description, canonical address, both language versions, share preview and structured data (schema.org) about the site, its owner and each project. A project with a public repository is described as `SoftwareSourceCode`, any other as `CreativeWork`; `SoftwareApplication` is left out on purpose, because Google reports it as faulty without ratings or reviews.
- **Fit for a search result**: a title has at most 60 characters and a description 110 to 160 (a longer one is cut at the end of a sentence), no two pages share either, and every page names its own address as canonical and has one `<h1>`. `tools/postbuild.mjs` checks all of that on every build and names the page that breaks it. The `check` job of the workflow also runs Lighthouse on seven pages and fails when the SEO score of one is below 100 (`lighthouserc.json`).
- **Share cards**: the picture a chat or social network shows next to a link. The home card has the logo and the name; every project page has its own card with icon, name, tagline and first screenshot, in both languages. `tools/make-share-cards.mjs` draws them from the project list into `public/share/`. The deploy does that before every build, so a new or changed project gets its card by itself; the pictures in the repository are what a local build uses (the file explains how to refresh them). Every card's address carries a fingerprint of its picture (`?v=…`, from `src/app/core/share-cards.json`, written by the same tool), so chats and browsers fetch a changed card instead of showing the old one from their cache.
- **Version numbers and GitHub numbers**: `tools/fetch-stats.mjs` reads stars, latest release with its files, and downloads of every linked repository before each build (on every push and once a day) and saves them in `src/app/core/stats.json`, so the pages and their structured data carry them. For a release published since the last build, the browser asks GitHub for the latest release of the project on screen and shows that (`src/app/core/stats.ts`); the answer is kept for 15 minutes. A project without a repository, such as a private one, shows no version.
- **`sitemap.xml`** lists every page with both language versions; `tools/postbuild.mjs` writes it together with `robots.txt` and the redirect pages of the former addresses. A former address is any redirect in `src/app/app.routes.ts`; its page names the new address for search engines too.
- **Icons**: scalable SVG and fallback favicons (`public/favicon.svg`, `favicon.ico`, `favicon-*.png`), Apple touch icon (`apple-touch-icon.png`), Windows tiles (`mstile-*.png`, `browserconfig.xml`) and PWA icons (`pwa-*.png`, `site.webmanifest`) live directly in `public/`.

## Deploy

Every push to `main` builds the site and publishes it through `.github/workflows/deploy.yml`. In the repository settings, Pages must use the source "GitHub Actions".

The same workflow has a second job, `check`, with ESLint and Lighthouse (settings in `lighthouserc.json`). The deploy waits for it: a lint error, or an accessibility or SEO score below the limit, holds the deploy back. The Lighthouse reports are attached to the workflow run. Lighthouse there measures a slow phone, so its performance score is lower than on a desktop.

GitHub Pages has no server, so `tools/postbuild.mjs` copies the client-side app shell to `404.html`. Unknown URLs then load the app and show its "not found" page.

Fonts are bundled with the site (via Fontsource). The page loads nothing from third-party servers.

The big "snake.tech" wordmark has its own small font file, `src/styles/fonts/wordmark.woff2`. It holds one fixed style of Archivo (SIL Open Font License, see `OFL-Archivo.txt` next to it) and is made with `python3 tools/make-wordmark-font.py` (needs `pip install fonttools brotli`).

The big outlined words in the background have one too, `src/styles/fonts/outline.woff2`: Saira (SIL Open Font License, see `OFL-Saira.txt`) at the one weight they use, with the parts of every letter merged into a single shape. Saira itself builds letters such as R from overlapping parts, and drawn as an outline those parts show as lines crossing inside the letter. It is made with `python3 tools/make-outline-font.py` (needs `pip install fonttools brotli skia-pathops`). Use `var(--font-outline)` for any text that is drawn as an outline.
