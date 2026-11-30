import { RenderMode, ServerRoute } from '@angular/ssr';
import { SEGMENTS } from './core/paths';
import { PROJECTS } from './core/projects';

const projectIds = async () => PROJECTS.map((p) => ({ id: p.id }));

/** Everything is prerendered to static HTML at build time (GitHub Pages has no server). */
export const serverRoutes: ServerRoute[] = [
  {
    path: `${SEGMENTS.project}/:id`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: projectIds,
  },
  {
    path: `en/${SEGMENTS.project}/:id`,
    renderMode: RenderMode.Prerender,
    getPrerenderParams: projectIds,
  },
  // old German addresses: one small redirect page per project
  { path: 'projekte/:id', renderMode: RenderMode.Prerender, getPrerenderParams: projectIds },
  // all other routes are static; unknown URLs go through 404.html and render in the browser
  { path: '**', renderMode: RenderMode.Prerender },
];
