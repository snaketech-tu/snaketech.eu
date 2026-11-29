# snaketech.eu

Portfolio website of **snake.tech**, served by GitHub Pages at [snaketech.eu](https://snaketech.eu).

Built with [Angular](https://angular.dev) and [Bootstrap](https://getbootstrap.com). Both languages are prerendered to static HTML at build time: German at `/`, English at `/en`.

## Develop

```bash
npm install
npm start        # dev server at http://localhost:4200
npm run build    # static site in dist/snaketech/browser
```

Node 22 or newer.

## Where things are

| What                                               | Where                                                   |
| -------------------------------------------------- | ------------------------------------------------------- |
| Projects shown in the selector                     | `src/app/core/projects.ts`                              |
| All texts, German and English                      | `src/app/core/texts.ts`                                 |
| Contact address, skills, "under construction" chip | `src/app/core/site.ts`                                  |
| Project screenshots                                | `public/projects/`                                      |
| Colours and fonts                                  | `src/styles/_tokens.scss`, `src/styles/_bootstrap.scss` |
| The cat                                            | `src/app/shared/pixel-cat.ts`                           |

To add a project, add an entry to `PROJECTS`. A project without a screenshot shows animated placeholder art.

The accent colour is set twice: `$primary` in `src/styles/_bootstrap.scss` for CSS, and `AZURE` in `src/app/core/theme.ts` for canvas drawing.

## Deploy

Every push to `main` builds the site and publishes it through `.github/workflows/deploy.yml`. In the repository settings, Pages must use the source "GitHub Actions".

GitHub Pages has no server, so `tools/postbuild.mjs` copies the client-side app shell to `404.html`. Unknown URLs then load the app and show its "not found" page.

Fonts are bundled with the site (via Fontsource). The page loads nothing from third-party servers.
