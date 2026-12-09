import { RenderMode, ServerRoute } from '@angular/ssr';
import { SEGMENTS } from './core/paths';
import { PROJECTS } from './core/projects';

const RETIRED_PROJECT_IDS = ['custom-software', 'b2b-shop'];
const projectIds = async () => PROJECTS.map((p) => ({ id: p.id }));
/** Former addresses also exist for retired projects and ids a project had before a rename. */
const projectIdsEver = async () =>
  [...PROJECTS.flatMap((p) => [p.id, ...(p.formerIds ?? [])]), ...RETIRED_PROJECT_IDS].map(
    (id) => ({ id }),
  );

/** Everything is prerendered to static HTML at build time (GitHub Pages has no server). */
export const serverRoutes: ServerRoute[] = [
  {
    path: `${SEGMENTS.project}/:id`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: projectIds,
  },
  {
    path: `de/${SEGMENTS.project}/:id`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: projectIds,
  },
  // former addresses (English below /en, German words): one small redirect page per project
  {
    path: `en/${SEGMENTS.project}/:id`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: projectIdsEver,
  },
  { path: 'projekte/:id', renderMode: RenderMode.Prerender, getPrerenderParams: projectIdsEver },
  // all other routes are static; unknown URLs go through 404.html and render in the browser
  { path: '**', renderMode: RenderMode.Prerender },
];
