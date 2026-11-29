import { RenderMode, ServerRoute } from '@angular/ssr';

/** Everything is prerendered to static HTML at build time (GitHub Pages has no server). */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'en', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
