# snaketech.eu

Portfolio website of **snake.tech**, served by GitHub Pages at [snaketech.eu](https://snaketech.eu).

Built with [Angular](https://angular.dev) and [Bootstrap](https://getbootstrap.com). Both languages are prerendered to static HTML at build time: German at `/`, English at `/en`.

## Develop

```bash
npm install
npm start        # dev server at http://localhost:4200
npm run build    # static site in dist/snaketech/browser
npm run lint     # ESLint for TypeScript and templates
```

Node 22 or newer.

## Where things are

| What                                              | Where                                                   |
| ------------------------------------------------- | ------------------------------------------------------- |
| Projects shown in the selector                    | `src/app/core/projects.ts`                              |
| All texts, German and English                     | `src/app/core/texts.ts`                                 |
| Contact address, owner, "under construction" chip | `src/app/core/site.ts`                                  |
| Project screenshots                               | `public/projects/`                                      |
| Colours and fonts                                 | `src/styles/_tokens.scss`, `src/styles/_bootstrap.scss` |
| The cat                                           | `src/app/shared/pixel-cat.ts`                           |

To add a project, add an entry to `PROJECTS`. A project without a screenshot shows animated placeholder art.

The accent colour is set twice: `$primary` in `src/styles/_bootstrap.scss` for CSS, and `AZURE` in `src/app/core/theme.ts` for canvas drawing.

## Extras

- **Dark design**: the switch is in the menu. The choice is kept in the browser.
- **Command palette**: `Ctrl+K` (or `⌘K`) searches sections, projects and actions. Commands are listed in `src/app/layout/palette/palette.ts`.
- **The cat** follows along outside the home screen, remembers how often it was petted and gets a top hat after 50 pets (`HAT_AT` in `src/app/core/cat-state.ts`).
- **404 page**: a small game, `src/app/pages/not-found/cat-game.ts`.
- **Boot screen and language redirect**: plain HTML and script in `src/index.html`, so both work before the app has loaded.

## Deploy

Every push to `main` builds the site and publishes it through `.github/workflows/deploy.yml`. In the repository settings, Pages must use the source "GitHub Actions".

The same workflow has a second job, `check`, with ESLint and Lighthouse (settings in `lighthouserc.json`). It reports problems but does not hold back a deploy; the Lighthouse reports are attached to the workflow run.

GitHub Pages has no server, so `tools/postbuild.mjs` copies the client-side app shell to `404.html`. Unknown URLs then load the app and show its "not found" page.

Fonts are bundled with the site (via Fontsource). The page loads nothing from third-party servers.
